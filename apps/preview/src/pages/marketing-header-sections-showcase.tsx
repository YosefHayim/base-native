import { MarketingHeaderSection } from 'base-native/marketing-header-sections'

import copy from '@/copy/marketing-header-sections.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingHeaderSectionsShowcase() {
  const sectionLooks = useSectionLooks()

  return (
    <MarketingSheet isFlush>
      <MarketingHeaderSection
        alignment="left"
        content="email"
        email={copy.showcase.email}
        entrance="none"
        links={copy.showcase.links}
        style={sectionLooks.section}
        tone="default"
        wordmark={copy.showcase.wordmark}
      />
    </MarketingSheet>
  )
}
