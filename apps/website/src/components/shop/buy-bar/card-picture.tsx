import { BuyBar } from 'touchmade/buy-bar'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { exampleApp } from '@/docs/example-apps/example-app'
import copy from './words.json'

export function BuyBarCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={132} cardPictureWidth={320}>
      <BuyBar
        currency="USD"
        defaultAmount={2}
        entrance="none"
        locale={copy.locale}
        price={3800}
        priceBefore={4800}
        onBuy={exampleApp.saysYes}
      />
    </FittedCardPicture>
  )
}
