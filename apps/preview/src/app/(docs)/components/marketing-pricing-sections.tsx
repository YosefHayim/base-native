import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingPricingSectionsPage } from '@/pages/marketing-pricing-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Pricing sections')
}

export default function MarketingPricingSectionsRoute() {
  return <MarketingPricingSectionsPage />
}
