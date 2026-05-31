import { NextRequest, NextResponse } from 'next/server'
import Parser from 'rss-parser'
import { ALL_FEEDS } from '@/lib/feeds'

const parser = new Parser({
  timeout: 8000,
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
    ],
  },
})

export interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
  snippet: string
  imageUrl?: string
}

const TIME_RANGES: Record<string, number> = {
  '48h': 48 * 60 * 60 * 1000,
  '1w': 7 * 24 * 60 * 60 * 1000,
  '1m': 30 * 24 * 60 * 60 * 1000,
}

const SYNONYMS: Record<string, string[]> = {
  funding: ['funding', 'fundraise', 'fundraising', 'funded', 'series a', 'series b', 'series c', 'series d', 'seed round', 'pre-seed', 'raised $', 'raises $', 'million round', 'billion round', 'venture capital', 'venture funding'],
  investment: ['investment', 'investing', 'investor', 'investors', 'venture capital', 'funding round'],
  raised: ['raised $', 'raises $', 'fundraise', 'funding round', 'series a', 'series b', 'series c'],
  series: ['series a', 'series b', 'series c', 'series d', 'series e', 'funding round'],
  acquisition: ['acquisition', 'acquired', 'acquires', 'acquiring', 'merger', 'merges', 'buyout', 'takeover'],
  robotics: ['robotics', 'robot', 'robots', 'robotic'],
  humanoid: ['humanoid', 'bipedal', 'figure ai', 'optimus', 'atlas', 'unitree'],
  drone: ['drone', 'drones', 'uav', 'uavs', 'quadcopter', 'uncrewed aerial'],
  autonomous: ['autonomous', 'self-driving', 'driverless', 'autopilot', 'robotaxi'],
  agriculture: ['agriculture', 'farming', 'agtech', 'ag tech', 'precision ag', 'agri'],
  ipo: ['ipo', 'initial public offering', 'public offering', 'goes public', 'going public'],
  valuation: ['valuation', 'valued at', 'worth $', 'market cap'],
}

function expandTerms(input: string): string[] {
  const words = input.toLowerCase().split(/\s+/).filter(Boolean)
  const expanded = new Set<string>()

  expanded.add(input.toLowerCase())
  for (const w of words) expanded.add(w)

  for (const w of words) {
    const syns = SYNONYMS[w]
    if (syns) for (const s of syns) expanded.add(s)
  }

  const fullInput = input.toLowerCase()
  for (const [key, syns] of Object.entries(SYNONYMS)) {
    if (fullInput.includes(key)) {
      for (const s of syns) expanded.add(s)
    }
  }

  return Array.from(expanded)
}

function termMatches(haystack: string, term: string): boolean {
  if (term.length <= 3) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`\\b${escaped}\\b`).test(haystack)
  }
  return haystack.includes(term)
}

function scoreArticle(item: NewsItem, terms: string[]): number {
  const title = item.title.toLowerCase()
  const snippet = item.snippet.toLowerCase()
  let score = 0
  for (const t of terms) {
    if (termMatches(title, t)) score += 3
    if (termMatches(snippet, t)) score += 1
  }
  return score
}

async function fetchFeed(url: string, source: string): Promise<NewsItem[]> {
  try {
    const feed = await parser.parseURL(url)
    return feed.items.slice(0, 40).map((item) => {
      const raw = item as unknown as Record<string, unknown>
      const mediaContent = raw.mediaContent as { $?: { url?: string } } | undefined
      const mediaThumbnail = raw.mediaThumbnail as { $?: { url?: string } } | undefined
      const imageUrl = mediaContent?.$?.url ?? mediaThumbnail?.$?.url

      const rawSnippet = item.contentSnippet ?? item.content ?? ''
      const snippet = rawSnippet.replace(/<[^>]+>/g, '').slice(0, 220)

      return {
        title: item.title ?? '',
        link: item.link ?? '',
        pubDate: item.pubDate ?? item.isoDate ?? '',
        source,
        snippet,
        imageUrl,
      }
    })
  } catch {
    return []
  }
}

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  const category = req.nextUrl.searchParams.get('category')?.trim() ?? ''
  const timeRange = req.nextUrl.searchParams.get('time') ?? ''

  const results = await Promise.allSettled(
    ALL_FEEDS.map((f) => fetchFeed(f.url, f.source)),
  )

  let items: NewsItem[] = results
    .filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value)

  // Time filtering
  if (timeRange && TIME_RANGES[timeRange]) {
    const cutoff = Date.now() - TIME_RANGES[timeRange]
    items = items.filter((item) => {
      if (!item.pubDate) return false
      return new Date(item.pubDate).getTime() >= cutoff
    })
  }

  // Category filter — narrow to topic first
  if (category) {
    const catTerms = category.toLowerCase().split(/\s+/).filter(Boolean)
    items = items.filter((item) => {
      const haystack = `${item.title} ${item.snippet} ${item.source}`.toLowerCase()
      return catTerms.some((t) => termMatches(haystack, t))
    })
  }

  // Query filter — score and rank by relevance
  if (query) {
    const queryTerms = expandTerms(query)
    const scored = items
      .map((item) => ({ item, score: scoreArticle(item, queryTerms) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
    items = scored.map((s) => s.item)
  } else {
    items.sort((a, b) => {
      const ta = a.pubDate ? new Date(a.pubDate).getTime() : 0
      const tb = b.pubDate ? new Date(b.pubDate).getTime() : 0
      return tb - ta
    })
  }

  // De-duplicate by link
  const unique = Array.from(new Map(items.map((i) => [i.link, i])).values())

  return NextResponse.json(
    { items: unique.slice(0, 15), total: unique.length },
    {
      headers: {
        'Cache-Control': 's-maxage=300, stale-while-revalidate=60',
      },
    },
  )
}
