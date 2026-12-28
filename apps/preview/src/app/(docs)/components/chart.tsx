import copy from '@/copy/chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ChartPage } from '@/pages/chart-page'

export function generateMetadata() {
  return writeControlMetadata('Chart', '/components/chart', copy.description)
}

export default function ChartRoute() {
  return <ChartPage />
}
