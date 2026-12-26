import { MarketingCareersSections } from 'base-native/marketing-careers-sections'

import copy from '@/copy/marketing-careers-sections.json'

import { createPlayground } from '../playground-section/playground'

const careers = copy.showcase

export const marketingCareersSectionsPlayground = createPlayground({
  control: MarketingCareersSections,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-careers-sections': { MarketingCareersSections },
  },
  start: (
    <MarketingCareersSections
      layout="simple01"
      eyebrow={careers.eyebrow}
      title={careers.title}
      description={careers.description}
      openings={careers.openings}
      primaryLabel={careers.primaryLabel}
      secondaryLabel={careers.secondaryLabel}
      viewLabel={careers.viewLabel}
      featureLabel={careers.featureLabel}
    />
  ),
  isWide: true,
})
