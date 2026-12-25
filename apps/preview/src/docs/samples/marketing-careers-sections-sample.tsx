import { MarketingCareersSections } from 'base-native/marketing-careers-sections'

import copy from '@/copy/marketing-careers-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingCareersSectionsSample() {
  const shownOpenings = copy.roles.slice(0, 2)

  return (
    <FittedSample
      sampleHeight={careersSampleHeight}
      sampleWidth={careersSampleWidth}
    >
      <MarketingCareersSections
        entrance="none"
        eyebrow={copy.eyebrow}
        featureLabel={copy.featureLabel}
        openings={shownOpenings}
        primaryLabel={copy.primaryLabel}
        secondaryLabel={copy.secondaryLabel}
        supporting={copy.supporting}
        title={copy.simpleTitle}
        variant="simple01"
        viewLabel={copy.viewLabel}
      />
    </FittedSample>
  )
}

const careersSampleWidth = 520
const careersSampleHeight = 417
