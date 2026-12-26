import { MarketingHeroHeader } from 'base-native/marketing-hero-headers'

import copy from '@/copy/marketing-hero-headers.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingHeroHeadersShowcase() {
  const sectionLooks = useSectionLooks()

  return (
    <MarketingSheet isFlush>
      <MarketingHeroHeader
        content={{ ...copy.showcase.content, showsProofDots: false }}
        entrance="none"
        style={sectionLooks.section}
        variant="split-form-02"
      />
    </MarketingSheet>
  )
}
