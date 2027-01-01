import { BarsWithLine } from 'touchmade/bars-with-line'

import copy from '@/copy/bars-with-line.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function BarsWithLineCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={380} cardPictureWidth={300}>
      <BarsWithLine
        bars={copy.sampleBars}
        entrance="none"
        label={copy.sampleLabel}
        line={copy.sampleLine}
      />
    </FittedCardPicture>
  )
}
