import { writeControlMetadata } from '@/docs/page-metadata'
import { RadarChartPage } from '@/pages/radar-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Radar chart', '/components/radar-chart')
}

export default function RadarChartRoute() {
  return <RadarChartPage />
}
