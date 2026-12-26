import { writeControlMetadata } from '@/docs/page-metadata'
import { CandleTimerPage } from '@/pages/candle-timer-page'

export function generateMetadata() {
  return writeControlMetadata('Candle timer')
}

export default function CandleTimerRoute() {
  return <CandleTimerPage />
}
