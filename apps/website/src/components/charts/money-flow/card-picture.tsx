import { MoneyFlow } from 'touchmade/money-flow'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function MoneyFlowCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={340} cardPictureWidth={300}>
      <MoneyFlow
        entrance="none"
        label={copy.sampleLabel}
        sources={copy.sampleSources}
        uses={copy.sampleUses}
      />
    </FittedCardPicture>
  )
}
