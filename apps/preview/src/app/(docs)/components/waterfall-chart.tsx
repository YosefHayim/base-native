import copy from '@/copy/waterfall-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WaterfallChartPage } from '@/pages/waterfall-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Waterfall chart',
    '/components/waterfall-chart',
    copy.description,
  )
}

export default function WaterfallChartRoute() {
  return <WaterfallChartPage />
}
