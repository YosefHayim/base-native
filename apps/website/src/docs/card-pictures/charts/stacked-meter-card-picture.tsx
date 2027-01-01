import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { writeGigabytes } from '@/examples/charts/stacked-meter-showcase'

export function StackedMeterCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={160} cardPictureWidth={228}>
      <StackedMeter
        entrance="none"
        formatAmount={writeGigabytes}
        label={copy.storageLabel}
        legend="names"
        parts={copy.sampleParts}
        size="lg"
        total={256}
      />
    </FittedCardPicture>
  )
}
