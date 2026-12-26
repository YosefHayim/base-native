import { writeControlMetadata } from '@/docs/page-metadata'
import { ChartPage } from '@/pages/chart-page'

export function generateMetadata() {
  return writeControlMetadata('Chart')
}

export default function ChartRoute() {
  return <ChartPage />
}
