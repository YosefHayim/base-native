import { MarketingMetricsSection } from 'base-native/marketing-metrics-sections'

import copy from '@/copy/marketing-metrics-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingMetricsSectionsSample() {
  return (
    <FittedSample
      sampleHeight={metricsSampleHeight}
      sampleWidth={metricsSampleWidth}
    >
      <MarketingMetricsSection
        copy={copy}
        entrance="none"
        variant="centeredText"
      />
    </FittedSample>
  )
}

const metricsSampleWidth = 420
const metricsSampleHeight = 277
