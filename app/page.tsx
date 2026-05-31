import Hero from '@/components/hero'
import BotSection from '@/components/bot-section'
import SentimentTracker from '@/components/sentiment-tracker'

export default function Home() {
  return (
    <main className="min-h-screen" style={{ backgroundColor: '#E0D7F0' }}>
      <Hero />
      <div className="flex gap-0 lg:gap-6 max-w-7xl mx-auto px-4">
        <aside className="hidden lg:block w-80 flex-shrink-0 pt-8">
          <div className="sticky top-8">
            <SentimentTracker />
          </div>
        </aside>
        <div className="flex-1 min-w-0">
          <BotSection />
        </div>
      </div>
      {/* Mobile sentiment tracker */}
      <div className="lg:hidden px-4 pb-16 max-w-3xl mx-auto">
        <SentimentTracker />
      </div>
    </main>
  )
}
