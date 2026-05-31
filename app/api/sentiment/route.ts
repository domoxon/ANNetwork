import { NextResponse } from 'next/server'
import Parser from 'rss-parser'
import { ALL_FEEDS } from '@/lib/feeds'

const parser = new Parser({ timeout: 8000 })

/* ───────────────────────────────────────────────
   Niche keyword map for sentiment scoring
   ─────────────────────────────────────────────── */

const NICHES: { label: string; keywords: string[] }[] = [
  { label: 'Humanoid Robots', keywords: ['humanoid', 'bipedal', 'figure ai', 'figure 0', 'atlas', 'optimus', 'digit', 'neo', 'unitree', '1x', 'sanctuary ai', 'agility'] },
  { label: 'Physical AI', keywords: ['physical ai', 'embodied ai', 'embodied intelligence', 'world model', 'foundation model robot', 'sim-to-real', 'sim2real'] },
  { label: 'Autonomous Vehicles', keywords: ['autonomous vehicle', 'self-driving', 'av ', 'waymo', 'cruise', 'robotaxi', 'zoox', 'lidar', 'adas', 'aurora', 'motional', 'mobileye'] },
  { label: 'Drones & UAVs', keywords: ['drone', 'uav', 'aerial', 'quadcopter', 'uncrewed', 'skydio', 'dji', 'evtol', 'vtol', 'urban air'] },
  { label: 'Industrial Automation', keywords: ['industrial robot', 'manufacturing', 'warehouse', 'logistics', 'factory', 'cobot', 'collaborative robot', 'fanuc', 'kuka', 'abb robot', 'pick and place'] },
  { label: 'AI Hardware & Chips', keywords: ['nvidia', 'gpu', 'chip', 'semiconductor', 'jetson', 'accelerator', 'edge ai', 'tpu', 'npu', 'groq', 'cerebras', 'asic'] },
  { label: 'Computer Vision', keywords: ['computer vision', 'perception', 'depth sensing', 'visual', 'object detection', 'image recognition', 'segmentation', '3d vision'] },
  { label: 'Manipulation', keywords: ['manipulation', 'grasping', 'dexterous', 'gripper', 'hand', 'teleoperation', 'haptic', 'force control'] },
  { label: 'Funding & Deals', keywords: ['funding', 'raised', 'investment', 'acquisition', 'series a', 'series b', 'series c', 'valuation', 'ipo', 'venture capital', 'seed round'] },
  { label: 'Locomotion', keywords: ['quadruped', 'legged', 'locomotion', 'walking', 'boston dynamics', 'spot', 'bipedal', 'running robot', 'agile robot'] },
  { label: 'Foundation Models', keywords: ['foundation model', 'llm', 'large language model', 'transformer', 'gpt', 'claude', 'gemini', 'open source model', 'fine-tun'] },
  { label: 'Surgical & Medical', keywords: ['surgical robot', 'medical robot', 'da vinci', 'intuitive surgical', 'rehabilitation robot', 'exoskeleton', 'prosthe'] },
  { label: 'AG Tech', keywords: ['agriculture', 'farming', 'agtech', 'ag tech', 'crop', 'harvest', 'precision ag', 'agri', 'tractor', 'weed', 'irrigation', 'livestock', 'agrirobot'] },
]

interface FeedItem {
  title: string
  content: string
  pubDate: string
}

async function fetchAllItems(): Promise<FeedItem[]> {
  const results = await Promise.allSettled(
    ALL_FEEDS.map(async (f) => {
      const feed = await parser.parseURL(f.url)
      return feed.items.map((item) => ({
        title: item.title ?? '',
        content: (item.contentSnippet ?? item.content ?? '').replace(/<[^>]+>/g, ''),
        pubDate: item.pubDate ?? item.isoDate ?? '',
      }))
    })
  )

  return results
    .filter((r): r is PromiseFulfilledResult<FeedItem[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value)
}

export interface SentimentNiche {
  label: string
  count: number
  score: number
  trend: 'hot' | 'warm' | 'neutral' | 'cold'
}

export async function GET() {
  const items = await fetchAllItems()

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const recentItems = items.filter((item) => {
    if (!item.pubDate) return false
    return new Date(item.pubDate).getTime() >= weekAgo
  })

  const nicheCounts = NICHES.map((niche) => {
    const count = recentItems.filter((item) => {
      const text = `${item.title} ${item.content}`.toLowerCase()
      return niche.keywords.some((kw) => text.includes(kw))
    }).length

    return { label: niche.label, count }
  })

  nicheCounts.sort((a, b) => b.count - a.count)

  const maxCount = Math.max(...nicheCounts.map((n) => n.count), 1)

  const ranked: SentimentNiche[] = nicheCounts.map((n) => {
    const ratio = n.count / maxCount
    let trend: SentimentNiche['trend'] = 'cold'
    if (ratio >= 0.7) trend = 'hot'
    else if (ratio >= 0.4) trend = 'warm'
    else if (ratio >= 0.15) trend = 'neutral'

    return {
      label: n.label,
      count: n.count,
      score: Math.round(ratio * 100),
      trend,
    }
  })

  return NextResponse.json(
    {
      niches: ranked,
      totalArticles: recentItems.length,
      totalSources: ALL_FEEDS.length,
      updatedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 's-maxage=600, stale-while-revalidate=120' } },
  )
}
