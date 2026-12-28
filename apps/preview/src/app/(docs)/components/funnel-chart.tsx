import copy from '@/copy/funnel-chart.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FunnelChartPage } from '@/pages/funnel-chart-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Funnel chart',
    '/components/funnel-chart',
    copy.description,
  )
}

export default function FunnelChartRoute() {
  return <FunnelChartPage />
}
