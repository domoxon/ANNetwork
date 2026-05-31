/* ═══════════════════════════════════════════════════
   SCANR — Master Feed Registry
   Single source of truth for /api/news & /api/sentiment
   ═══════════════════════════════════════════════════ */

export interface FeedSource {
  url: string
  source: string
}

/* ─── News & editorial RSS ─────────────────────── */

const NEWS_FEEDS: FeedSource[] = [
  // Robotics-first
  { url: 'https://www.therobotreport.com/feed/', source: 'The Robot Report' },
  { url: 'https://roboticsandautomationnews.com/feed/', source: 'Robotics & Automation News' },
  { url: 'https://robohub.org/feed/', source: 'Robohub' },
  { url: 'https://hackaday.com/category/robots-hacks/feed/', source: 'Hackaday Robots' },
  { url: 'http://export.arxiv.org/rss/cs.RO', source: 'ArXiv Robotics' },
  { url: 'https://techxplore.com/rss-feed/robotics-news/', source: 'TechXplore Robotics' },

  // Broad AI & deep tech
  { url: 'https://spectrum.ieee.org/feeds/topic/robotics.rss', source: 'IEEE Spectrum' },
  { url: 'https://techcrunch.com/tag/robotics/feed/', source: 'TechCrunch' },
  { url: 'https://venturebeat.com/category/robotics/feed/', source: 'VentureBeat' },
  { url: 'https://www.technologyreview.com/feed/', source: 'MIT Tech Review' },
  { url: 'https://www.artificialintelligence-news.com/feed/', source: 'AI News' },
  { url: 'https://the-decoder.com/feed/', source: 'The Decoder' },
  { url: 'https://www.marktechpost.com/feed/', source: 'MarkTechPost' },
  { url: 'https://syncedreview.com/feed/', source: 'Synced Review' },
  { url: 'https://analyticsindiamag.com/feed/', source: 'Analytics India Mag' },
  { url: 'https://singularityhub.com/feed/', source: 'Singularity Hub' },
  { url: 'https://futurism.com/feed', source: 'Futurism' },
  { url: 'https://www.nextbigfuture.com/feed', source: 'Next Big Future' },
  { url: 'https://thenextweb.com/feed', source: 'The Next Web' },

  // Industry labs & research
  { url: 'https://deepmind.google/blog/rss.xml', source: 'Google DeepMind' },
  { url: 'https://openai.com/blog/rss.xml', source: 'OpenAI' },
  { url: 'https://blog.google/technology/ai/rss/', source: 'Google AI Blog' },
  { url: 'https://news.mit.edu/topic/mitartificial-intelligence2-rss.xml', source: 'MIT News AI' },

  // Autonomous vehicles & drones
  { url: 'https://electrek.co/feed/', source: 'Electrek' },
  { url: 'https://dronedj.com/feed/', source: 'DroneDJ' },

  // Science & general
  { url: 'https://www.sciencedaily.com/rss/computers_math/robotics.xml', source: 'ScienceDaily Robotics' },
  { url: 'https://feeds.feedburner.com/oreilly/radar', source: "O'Reilly Radar" },

  // Investment
  { url: 'https://www.nanalyze.com/feed/', source: 'Nanalyze' },

  // AG Tech & agricultural automation
  { url: 'https://agfundernews.com/feed', source: 'AgFunder News' },
  { url: 'https://www.globalagtechinitiative.com/feed/', source: 'Global AgTech Initiative' },
  { url: 'https://www.roboticsandautomationmagazine.co.uk/feed/', source: 'Robotics & Automation Magazine' },

  // Funding, VC & startup news
  { url: 'https://news.crunchbase.com/feed/', source: 'Crunchbase News' },
  { url: 'https://techcrunch.com/category/venture/feed/', source: 'TechCrunch Venture' },
  { url: 'https://sifted.eu/feed', source: 'Sifted' },
  { url: 'https://techstartups.com/feed/', source: 'Tech Startups' },
]

/* ─── Exports ──────────────────────────────────── */

export const ALL_FEEDS = NEWS_FEEDS
