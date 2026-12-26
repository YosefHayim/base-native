import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingBannersPage } from '@/pages/marketing-banners-page'

export function generateMetadata() {
  return writeControlMetadata('Marketing banners')
}

export default function MarketingBannersRoute() {
  return <MarketingBannersPage />
}
