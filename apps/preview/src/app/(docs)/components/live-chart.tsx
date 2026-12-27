import { writeControlMetadata } from '@/docs/page-metadata'
import { LiveChartPage } from '@/pages/live-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Live chart', '/components/live-chart')
}

export default function LiveChartRoute() {
  return <LiveChartPage />
}
