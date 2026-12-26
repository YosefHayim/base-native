import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingHeroHeadersPage } from '@/pages/marketing-hero-headers-page'

export function generateMetadata() {
  return writeControlMetadata('Hero headers')
}

export default function MarketingHeroHeadersRoute() {
  return <MarketingHeroHeadersPage />
}
