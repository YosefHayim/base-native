import { writeControlMetadata } from '@/docs/page-metadata'
import { MetricPage } from '@/pages/metric-page'

export function generateMetadata() {
  return writeControlMetadata('Metric')
}

export default function MetricRoute() {
  return <MetricPage />
}
