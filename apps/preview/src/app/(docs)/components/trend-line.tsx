import { writeControlMetadata } from '@/docs/page-metadata'
import { TrendLinePage } from '@/pages/trend-line-page'

export function generateMetadata() {
  return writeControlMetadata('Trend line', '/components/trend-line')
}

export default function TrendLineRoute() {
  return <TrendLinePage />
}
