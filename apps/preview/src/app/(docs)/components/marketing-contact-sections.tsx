import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingContactSectionsPage } from '@/pages/marketing-contact-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Contact sections')
}

export default function MarketingContactSectionsRoute() {
  return <MarketingContactSectionsPage />
}
