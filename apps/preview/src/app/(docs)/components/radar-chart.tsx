import { writeControlMetadata } from '@/docs/page-metadata'
import { RadarChartPage } from '@/pages/radar-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Radar chart')
}

export default function RadarChartRoute() {
  return <RadarChartPage />
}
