import { MarketingFeaturesSection } from 'base-native/marketing-features-sections'

import copy from '@/copy/marketing-features-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingFeaturesSectionsSample() {
  const shownFeatures = copy.items.slice(0, 2)

  return (
    <FittedSample
      sampleHeight={featuresSampleHeight}
      sampleWidth={featuresSampleWidth}
    >
      <MarketingFeaturesSection
        layout="alternating01"
        entrance="none"
        eyebrow={copy.eyebrow}
        imageLabel={copy.imageLabel}
        integrationLabel={copy.integrationLabel}
        integrations={null}
        items={shownFeatures}
        mockupLabel={copy.mockupLabel}
        primaryLabel={copy.primaryLabel}
        secondaryLabel={null}
        description={copy.supporting}
        tabs={null}
        title={copy.sectionTitle}
      />
    </FittedSample>
  )
}

const featuresSampleWidth = 520
const featuresSampleHeight = 437
