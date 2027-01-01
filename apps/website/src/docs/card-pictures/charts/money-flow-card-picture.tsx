import { MoneyFlow } from 'touchmade/money-flow'

import copy from '@/copy/money-flow.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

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
