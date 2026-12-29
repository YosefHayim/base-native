import { CartScreen } from 'touchmade/cart-screen'

import shop from '@/copy/buying-flow.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { shopItems } from '@/docs/example-apps/shop-example'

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
