import { OrderSummary } from 'touchmade/order-summary'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { potteryLines } from './products'
import copy from './words.json'

export function OrderSummaryCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={322} cardPictureWidth={300}>
      <OrderSummary
        currency="USD"
        delivery={0}
        entrance="none"
        folding="never"
        lines={potteryLines.slice(0, 2)}
        locale={copy.locale}
        title={copy.sampleLabel}
      />
    </FittedCardPicture>
  )
}
