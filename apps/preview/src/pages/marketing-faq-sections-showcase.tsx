import { MarketingFaqSection } from 'base-native/marketing-faq-sections'

import copy from '@/copy/marketing-faq-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingFaqSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingFaqSection
        defaultOpenIds={['import']}
        layout="accordion01"
        entrance="none"
        eyebrow={copy.showcase.eyebrow}
        framed={false}
        items={copy.showcase.items}
        description={copy.showcase.description}
        title={copy.showcase.title}
      />
    </MarketingSheet>
  )
}
