import { MarketingFaqSection } from 'base-native/marketing-faq-sections'

import copy from '@/copy/marketing-faq-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingFaqSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingFaqSection
        defaultOpenIds={['import']}
        design="accordion01"
        entrance="none"
        eyebrow={copy.showcase.eyebrow}
        isFramed={false}
        items={copy.showcase.items}
        supporting={copy.showcase.supporting}
        title={copy.showcase.title}
      />
    </MarketingSheet>
  )
}
