import { MarketingTestimonials } from 'base-native/marketing-testimonial-sections'

import copy from '@/copy/marketing-testimonial-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingTestimonialSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingTestimonials
        copy={copy.showcase.section}
        entrance="none"
        entries={copy.showcase.entries}
        variant="centered01"
      />
    </MarketingSheet>
  )
}
