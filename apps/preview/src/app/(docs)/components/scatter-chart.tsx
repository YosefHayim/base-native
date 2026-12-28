import copy from '@/copy/scatter-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ScatterChartPage } from '@/pages/scatter-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Scatter chart',
    '/components/scatter-chart',
    copy.description,
  )
}

export default function ScatterChartRoute() {
  return <ScatterChartPage />
}
