import copy from '@/copy/trend-line.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TrendLinePage } from '@/pages/trend-line-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Trend line',
    '/components/trend-line',
    copy.description,
  )
}

export default function TrendLineRoute() {
  return <TrendLinePage />
}
