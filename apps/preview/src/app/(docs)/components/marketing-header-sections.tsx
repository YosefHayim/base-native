import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingHeaderSectionsPage } from '@/pages/marketing-header-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Header sections')
}

export default function MarketingHeaderSectionsRoute() {
  return <MarketingHeaderSectionsPage />
}
