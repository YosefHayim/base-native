import { ChipGroup } from 'touchmade/chip-group'

import copy from '@/copy/chip-group.json'
import { interestChips } from '@/pages/chip-group-chips'

import { FittedCardPicture } from './card-picture-frame'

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
