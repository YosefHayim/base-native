import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingBlogSectionsPage } from '@/pages/marketing-blog-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Marketing blog sections')
}

export default function MarketingBlogSectionsRoute() {
  return <MarketingBlogSectionsPage />
}
