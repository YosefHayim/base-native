import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingFeaturesSectionsPage } from '@/pages/marketing-features-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Features sections')
}

export default function MarketingFeaturesSectionsRoute() {
  return <MarketingFeaturesSectionsPage />
}
