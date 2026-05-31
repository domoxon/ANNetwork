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

/* ───────────────────────────────────────────────
   Synonym expansion — when a user types a broad
   term, also match related words so results
   aren't missed due to phrasing differences.
   ─────────────────────────────────────────────── */

const SYNONYMS: Record<string, string[]> = {
  funding: ['funding', 'fundraise', 'fundraising', 'raised', 'raises', 'raise', 'round', 'investment', 'investors', 'backed', 'capital', 'venture', 'series a', 'series b', 'series c', 'series d', 'seed', 'pre-seed', 'valuation', 'ipo'],
  investment: ['investment', 'invest', 'funding', 'raised', 'round', 'venture', 'capital', 'backed'],
  series: ['series a', 'series b', 'series c', 'series d', 'series e', 'funding round', 'raise'],
  acquisition: ['acquisition', 'acquired', 'acquires', 'merger', 'merges', 'buyout', 'takeover'],
  robotics: ['robotics', 'robot', 'robots', 'robotic', 'humanoid', 'cobot', 'automation'],
  humanoid: ['humanoid', 'bipedal', 'figure ai', 'optimus', 'digit', 'atlas', 'unitree', '1x', 'neo'],
  drone: ['drone', 'drones', 'uav', 'uavs', 'aerial', 'quadcopter', 'uncrewed'],
  autonomous: ['autonomous', 'self-driving', 'driverless', 'autopilot', 'adas', 'robotaxi'],
  ai: ['artificial intelligence', 'ai ', 'machine learning', 'deep learning', 'neural network', 'llm', 'foundation model'],
  agriculture: ['agriculture', 'farming', 'agtech', 'ag tech', 'crop', 'harvest', 'precision ag', 'agri'],
}

function expandTerms(input: string): string[] {
  const words = input.toLowerCase().split(/\s+/).filter(Boolean)
  const expanded = new Set<string>()

  // Always add the original terms
  for (const w of words) expanded.add(w)

  // Also add the full input as a phrase
  expanded.add(input.toLowerCase())

  // Expand synonyms
  for (const w of words) {
    const syns = SYNONYMS[w]
    if (syns) {
      for (const s of syns) expanded.add(s)
    }
  }

  // Check multi-word keys (e.g. user types "series c round")
  const fullInput = input.toLowerCase()
  for (const [key, syns] of Object.entries(SYNONYMS)) {
    if (fullInput.includes(key)) {
      for (const s of syns) expanded.add(s)
    }
  }

  return Array.from(expanded)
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

  // Keyword filtering with synonym expansion
  const rawSearch = [query, category].filter(Boolean).join(' ')
  if (rawSearch) {
    const expandedTerms = expandTerms(rawSearch)
    items = items.filter((item) => {
      const haystack = `${item.title} ${item.snippet} ${item.source}`.toLowerCase()
      return expandedTerms.some((t) => haystack.includes(t))
    })
  }

  // Sort newest first
  items.sort((a, b) => {
    const ta = a.pubDate ? new Date(a.pubDate).getTime() : 0
    const tb = b.pubDate ? new Date(b.pubDate).getTime() : 0
    return tb - ta
  })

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
