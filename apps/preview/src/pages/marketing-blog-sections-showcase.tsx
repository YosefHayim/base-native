import { MarketingBlogSections } from 'base-native/marketing-blog-sections'

import copy from '@/copy/marketing-blog-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingBlogSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingBlogSections
        copy={copy.showcase}
        layout="simple03"
        entrance="none"
        framed={false}
      />
    </MarketingSheet>
  )
}
