import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingFaqSectionsPage } from '@/pages/marketing-faq-sections-page'

export function generateMetadata() {
  return writeControlMetadata('FAQ sections')
}

export default function MarketingFaqSectionsRoute() {
  return <MarketingFaqSectionsPage />
}
