import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingHeaderNavigationsPage } from '@/pages/marketing-header-navigations-page'

export function generateMetadata() {
  return writeControlMetadata('Marketing header menus')
}

export default function MarketingHeaderNavigationsRoute() {
  return <MarketingHeaderNavigationsPage />
}
