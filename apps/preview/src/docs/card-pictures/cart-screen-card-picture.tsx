import { CartScreen } from 'touchmade/cart-screen'

import shop from '@/copy/buying-flow.json'

import { exampleApp } from '../example-app'
import { shopItems } from '../shop-example'
import { ScreenCardPicture } from './screen-card-picture'

export function CartScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <CartScreen
        currency={shop.currency}
        defaultItems={shopItems.slice(0, 2)}
        locale={shop.locale}
        onCheckout={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
