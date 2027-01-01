import { BarsWithLine } from 'touchmade/bars-with-line'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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
