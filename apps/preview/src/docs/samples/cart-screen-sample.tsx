import { CartScreen } from 'base-native/cart-screen'

import shop from '@/copy/buying-flow.json'

import { exampleApp } from '../example-app'
import { shopItems } from '../shop-example'
import { ScreenSample } from './screen-sample'

export function CartScreenSample() {
  return (
    <ScreenSample>
      <CartScreen
        currency={shop.currency}
        defaultItems={shopItems.slice(0, 2)}
        locale={shop.locale}
        onCheckout={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
