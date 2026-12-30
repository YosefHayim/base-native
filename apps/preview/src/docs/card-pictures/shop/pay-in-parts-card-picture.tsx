import { PayInParts } from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { onePaid, planDay } from '@/examples/shop/pay-in-parts-plans'

export function PayInPartsCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={330} cardPictureWidth={320}>
      <PayInParts
        currency="USD"
        entrance="none"
        locale={copy.locale}
        payments={onePaid}
        today={planDay}
        variant="ghost"
      />
    </FittedCardPicture>
  )
}
