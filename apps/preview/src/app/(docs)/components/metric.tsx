import copy from '@/copy/metric.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MetricPage } from '@/pages/metric-page'

export function generateMetadata() {
  return writeControlMetadata('Metric', '/components/metric', copy.description)
}

export default function MetricRoute() {
  return <MetricPage />
}
