# Autonomous News Network

Real-time news scanner for robotics, physical AI, autonomous vehicles, AG tech, and deep tech. Aggregates 35+ RSS feeds with synonym-expanded search, category filtering, and a sentiment tracker ranking industry niches by weekly coverage volume.

## Features

- **35+ RSS sources** — robotics, AI, deep tech, AG tech, funding/VC, research labs
- **Synonym expansion search** — typing "funding" also matches "raised", "series A", "venture capital", etc.
- **12 category filters** — Humanoid Robots, Physical AI, Autonomous Vehicles, Drones, Industrial Automation, AI Hardware, Computer Vision, Funding & Deals, Manipulation, Locomotion, AG Tech
- **Time range filtering** — Last 48 hours, last week, last month
- **Sentiment tracker** — ranks niches by weekly article volume (hot/warm/neutral/cold)
- **Scroll-expansion hero** — video hero with scroll-driven animation

## Tech Stack

- **Next.js 15** with App Router and Turbopack
- **TypeScript** + **Tailwind CSS**
- **Framer Motion** for scroll animations
- **rss-parser** for feed aggregation (no API keys required)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Deploy to Vercel — connect this repo and it auto-deploys on push.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/domoxon/ScanrFrontier)

## Brand Palette

| Token | Hex |
|-------|-----|
| Electric Blue | `#556CFF` |
| Deep Neural Blue | `#1B23A8` |
| Midnight Core | `#02004A` |
| Page Background | `#E0D7F0` |

## Fonts

- **Orbitron** — hero title only
- **Poppins Light (300)** — all body text
