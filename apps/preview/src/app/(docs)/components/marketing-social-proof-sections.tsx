import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingSocialProofSectionsPage } from '@/pages/marketing-social-proof-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Social proof')
}

export default function MarketingSocialProofSectionsRoute() {
  return <MarketingSocialProofSectionsPage />
}
