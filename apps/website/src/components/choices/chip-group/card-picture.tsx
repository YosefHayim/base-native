import { ChipGroup } from 'touchmade/chip-group'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { interestChips } from './chips'
import copy from './words.json'

export function ChipGroupCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={132} cardPictureWidth={236}>
      <ChipGroup
        chips={interestChips}
        defaultValue={['walks', 'music', 'gardens']}
        entrance="none"
        label={copy.limitLabel}
        showLabel={false}
        type="multiple"
      />
    </FittedCardPicture>
  )
}
