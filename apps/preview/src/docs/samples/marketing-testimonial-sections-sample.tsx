import { MarketingTestimonials } from 'base-native/marketing-testimonial-sections'

import copy from '@/copy/marketing-testimonial-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingTestimonialSectionsSample() {
  return (
    <FittedSample
      sampleHeight={testimonialSampleHeight}
      sampleWidth={testimonialSampleWidth}
    >
      <MarketingTestimonials
        copy={copy}
        entrance="none"
        entries={featuredEntries}
        variant="centered01"
      />
    </FittedSample>
  )
}

const featuredEntries = [
  {
    company: copy.companyOne,
    id: 'first',
    initials: copy.initialsOne,
    name: copy.nameOne,
    quote: copy.quoteOne,
    rating: 5,
    role: copy.roleOne,
  },
]

const testimonialSampleWidth = 420
const testimonialSampleHeight = 284
