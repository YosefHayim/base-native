import copy from '@/copy/pie-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PieChartPage } from '@/pages/pie-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Pie chart',
    '/components/pie-chart',
    copy.description,
  )
}

export default function PieChartRoute() {
  return <PieChartPage />
}
