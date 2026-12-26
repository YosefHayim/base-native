import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingContentRichTextSectionsPage } from '@/pages/marketing-content-rich-text-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Rich-text sections')
}

export default function MarketingContentRichTextSectionsRoute() {
  return <MarketingContentRichTextSectionsPage />
}
