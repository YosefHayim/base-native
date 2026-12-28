import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'
import { writeGigabytes } from '@/pages/stacked-meter-showcase'

import { FittedSample } from './sample-frame'

export function StackedMeterSample() {
  return (
    <FittedSample sampleHeight={160} sampleWidth={228}>
      <StackedMeter
        entrance="none"
        formatAmount={writeGigabytes}
        label={copy.storageLabel}
        legend="names"
        parts={copy.sampleParts}
        size="lg"
        total={256}
      />
    </FittedSample>
  )
}
