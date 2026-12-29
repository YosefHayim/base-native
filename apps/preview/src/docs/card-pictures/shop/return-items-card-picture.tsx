import { ReturnItems } from 'touchmade/return-items'

import copy from '@/copy/return-items.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  answerForOne,
  bowl,
  changedMind,
  mug,
  reasons,
  returnDay,
} from '@/examples/shop/return-items-order'

async function leaveSendPress() {}

export function ReturnItemsCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={300} cardPictureWidth={340}>
      <ReturnItems
        currency="USD"
        defaultValue={answerForOne({
          itemId: mug.id,
          quantity: 2,
          reasonId: changedMind.id,
        })}
        entrance="none"
        items={[mug, bowl]}
        locale={copy.locale}
        reasons={reasons}
        refunds={[]}
        today={returnDay}
        onSend={leaveSendPress}
      />
    </FittedCardPicture>
  )
}
