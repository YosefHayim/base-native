import { writeControlMetadata } from '@/docs/page-metadata'
import { CandlestickChartPage } from '@/pages/candlestick-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Candlestick chart',
    '/components/candlestick-chart',
  )
}

export default function CandlestickChartRoute() {
  return <CandlestickChartPage />
}
