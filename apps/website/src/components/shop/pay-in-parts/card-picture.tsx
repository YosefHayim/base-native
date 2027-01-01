import { PayInParts } from 'touchmade/pay-in-parts'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { onePaid, planDay } from './plans'
import copy from './words.json'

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
