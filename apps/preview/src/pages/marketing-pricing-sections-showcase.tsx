import { MarketingPricingSections } from 'base-native/marketing-pricing-sections'

import copy from '@/copy/marketing-pricing-sections.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingPricingSectionsShowcase() {
  const sectionLooks = useSectionLooks()

  return (
    <MarketingSheet isFlush>
      <MarketingPricingSections
        plans={copy.showcase.plans}
        style={sectionLooks.section}
        supporting={copy.showcase.supporting}
        terms={[
          { ...copy.showcase.monthly, id: 'monthly' },
          { ...copy.showcase.yearly, id: 'yearly' },
        ]}
        title={copy.showcase.title}
        variant="simpleCards01"
      />
    </MarketingSheet>
  )
}
