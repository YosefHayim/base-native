import copy from '@/copy/tide-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TideChartPage } from '@/pages/tide-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tide chart',
    '/components/tide-chart',
    copy.description,
  )
}

export default function TideChartRoute() {
  return <TideChartPage />
}
