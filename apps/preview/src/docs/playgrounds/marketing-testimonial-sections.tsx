import { MarketingTestimonials } from 'base-native/marketing-testimonial-sections'

import copy from '@/copy/marketing-testimonial-sections.json'

import { createPlayground } from '../playground-section/playground'

const LAYOUTS = [
  'centered01',
  'centered02',
  'centered03',
  'additionalCentered01',
  'additionalCentered02',
  'additionalCentered03',
  'leftAligned',
  'additionalLeftAligned',
  'splitImage01',
  'splitImage02',
  'splitImage03',
  'abstractImage',
  'glassCards01',
  'glassCards02',
  'glassCards03',
  'caseStudyCards',
  'standardCard',
  'splitImageCard',
  'socialCards01',
  'socialCards02',
  'socialCards03',
  'brandedCard',
  'brandedSplitImageCard',
  'brandedSocialCards01',
  'brandedSocialCards02',
  'brandedSocialCards03',
]

export const marketingTestimonialSectionsPlayground = createPlayground({
  control: MarketingTestimonials,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-testimonial-sections': { MarketingTestimonials },
  },
  start: (
    <MarketingTestimonials
      layout="centered01"
      copy={copy.playgroundSection}
      entries={copy.playgroundEntries}
    />
  ),
  kinds: { layout: { type: 'choice', choices: LAYOUTS } },
  isWide: true,
})
