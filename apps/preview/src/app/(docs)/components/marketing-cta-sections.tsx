import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingCtaSectionsPage } from '@/pages/marketing-cta-sections-page'

export function generateMetadata() {
  return writeControlMetadata('CTA sections')
}

export default function MarketingCtaSectionsRoute() {
  return <MarketingCtaSectionsPage />
}
