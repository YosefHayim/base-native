import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingFootersPage } from '@/pages/marketing-footers-page'

export function generateMetadata() {
  return writeControlMetadata('Marketing footers')
}

export default function MarketingFootersRoute() {
  return <MarketingFootersPage />
}
