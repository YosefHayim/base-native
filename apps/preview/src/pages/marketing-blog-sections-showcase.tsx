import { MarketingBlogSections } from 'base-native/marketing-blog-sections'

import copy from '@/copy/marketing-blog-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingBlogSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingBlogSections
        copy={copy.showcase}
        design="simple03"
        entrance="none"
        isFramed={false}
      />
    </MarketingSheet>
  )
}
