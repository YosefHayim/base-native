import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingMetricsSectionsPage } from '@/pages/marketing-metrics-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Marketing metrics')
}

export default function MarketingMetricsSectionsRoute() {
  return <MarketingMetricsSectionsPage />
}
