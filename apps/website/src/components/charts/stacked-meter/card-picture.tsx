import { StackedMeter } from 'touchmade/stacked-meter'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { writeGigabytes } from './showcase'
import copy from './words.json'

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
