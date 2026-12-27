import { writeControlMetadata } from '@/docs/page-metadata'
import { FunnelChartPage } from '@/pages/funnel-chart-page'

export function generateMetadata() {
  return writeControlMetadata('Funnel chart', '/components/funnel-chart')
}

export default function FunnelChartRoute() {
  return <FunnelChartPage />
}
