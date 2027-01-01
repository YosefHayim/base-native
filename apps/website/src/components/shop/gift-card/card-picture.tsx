import { GiftCard } from 'touchmade/gift-card'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function GiftCardCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={194} cardPictureWidth={300}>
      <GiftCard
        amount={5000}
        currency="USD"
        defaultOpen={false}
        entrance="none"
        from={copy.from}
        locale={copy.locale}
        to={copy.to}
      />
    </FittedCardPicture>
  )
}
