import { MarketingFaqSection } from 'base-native/marketing-faq-sections'

import copy from '@/copy/marketing-faq-sections.json'

import { createPlayground } from '../playground-section/playground'

const shownQuestions = copy.ordersItems.slice(0, 3)

export const marketingFaqSectionsPlayground = createPlayground({
  control: MarketingFaqSection,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-faq-sections': { MarketingFaqSection },
  },
  start: (
    <MarketingFaqSection
      layout="accordion01"
      items={shownQuestions}
      title={copy.accordion01Heading}
      eyebrow={copy.accordion01Eyebrow}
      description={copy.accordion01Supporting}
      actionLabel={copy.accordion01Action}
      defaultOpenIds={['delivery']}
    />
  ),
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'simple01',
        'simple02',
        'simple03',
        'simple04',
        'accordion01',
        'accordion02',
        'accordion03',
        'accordion04',
        'simpleBrand01',
        'simpleBrand02',
        'simpleBrand03',
        'simpleBrand04',
        'accordionBrand01',
        'accordionBrand02',
        'accordionBrand03',
        'accordionBrand04',
      ],
    },
  },
  isWide: true,
})
