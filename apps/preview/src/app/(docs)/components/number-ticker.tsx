import copy from '@/copy/number-ticker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NumberTickerPage } from '@/pages/number-ticker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Number ticker',
    '/components/number-ticker',
    copy.description,
  )
}

export default function NumberTickerRoute() {
  return <NumberTickerPage />
}
