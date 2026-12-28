import copy from '@/copy/live-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LiveChartPage } from '@/pages/live-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Live chart',
    '/components/live-chart',
    copy.description,
  )
}

export default function LiveChartRoute() {
  return <LiveChartPage />
}
