import { MarketingBanner } from 'base-native/marketing-banners'

import copy from '@/copy/marketing-banners.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingBannersShowcase() {
  const sectionLooks = useSectionLooks()

  return (
    <MarketingSheet isFlush>
      <MarketingBanner
        {...copy.showcase.banner}
        content="textField"
        entrance="none"
        style={sectionLooks.section}
        theme="default"
        width="standard"
      />
    </MarketingSheet>
  )
}
