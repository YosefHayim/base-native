import copy from '@/copy/radar-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RadarChartPage } from '@/pages/radar-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Radar chart',
    '/components/radar-chart',
    copy.description,
  )
}

export default function RadarChartRoute() {
  return <RadarChartPage />
}
