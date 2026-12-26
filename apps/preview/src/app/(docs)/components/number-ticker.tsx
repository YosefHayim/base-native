import { writeControlMetadata } from '@/docs/page-metadata'
import { NumberTickerPage } from '@/pages/number-ticker-page'

export function generateMetadata() {
  return writeControlMetadata('Number ticker')
}

export default function NumberTickerRoute() {
  return <NumberTickerPage />
}
