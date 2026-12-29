import { BuyBar } from 'touchmade/buy-bar'

import copy from '@/copy/buy-bar.json'

import { exampleApp } from '../example-app'
import { FittedCardPicture } from './card-picture-frame'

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
