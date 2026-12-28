import { writeControlMetadata } from '@/docs/page-metadata'
import { ScatterChartPage } from '@/pages/scatter-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Scatter chart', '/components/scatter-chart')
}

export default function ScatterChartRoute() {
  return <ScatterChartPage />
}
