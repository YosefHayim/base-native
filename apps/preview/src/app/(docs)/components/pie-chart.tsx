import { writeControlMetadata } from '@/docs/page-metadata'
import { PieChartPage } from '@/pages/pie-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Pie chart', '/components/pie-chart')
}

export default function PieChartRoute() {
  return <PieChartPage />
}
