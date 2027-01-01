import { CartScreen } from 'touchmade/cart-screen'
import { CheckoutScreen } from 'touchmade/checkout-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import shop from '@/copy/buying-flow.json'
import copy from '@/copy/cart-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { exampleShop } from '@/docs/example-apps/shop-example'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import en from '@/en.json'
import { shopKitParts } from '@/walks/shop-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

async function checkCoupon(
  code: string = shop.coupon,
  lines: readonly { price: number; quantity?: number }[] = shop.items,
) {
  return exampleShop.checkCoupon(code, lines)
}

// The code under the phone shows what the server would answer.
runsLine(checkCoupon, {
  handlerName: 'checkCoupon',
  line: "return Promise.resolve({ status: 'applied', savings: 1300 } as const)",
  uses: CartScreen,
})

const refuseCheckout = exampleApp.saysNo({ message: copy.refused })

export const cartScreenPlayground = createPlayground({
  control: CartScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...shopKitParts,
    CheckoutScreen,
    OrderTrackingScreen,
    ScreenRow,
    ScreenRowGroup,
  ],
  importsByPath: { 'touchmade/cart-screen': { CartScreen } },
  isScreen: true,
  start: (
    <CartScreen
      currency={shop.currency}
      defaultItems={shop.items}
      delivery={shop.deliveryCents}
      freeDeliveryFrom={shop.freeDeliveryFrom}
      locale={shop.locale}
      onCheckCoupon={checkCoupon}
      onCheckout={exampleApp.saysYes}
    />
  ),
  leavesOut: ['defaultItems', 'items', 'defaultCoupon'],
  kinds: {
    currency: {
      type: 'examples',
      examples: { EUR: 'EUR', USD: 'USD', JPY: 'JPY' },
    },
    locale: {
      type: 'examples',
      examples: { 'en-IE': 'en-IE', 'de-DE': 'de-DE', 'en-US': 'en-US' },
    },
    delivery: {
      type: 'examples',
      examples: { '4.90': 490, '0': 0, [copy.unknownDelivery]: null },
    },
    freeDeliveryFrom: {
      type: 'examples',
      examples: { '150': 15000, '100': 10000, [copy.never]: undefined },
    },
    onCheckCoupon: { type: 'handler', handler: checkCoupon },
    onCheckout: { type: 'examples', examples: listAnswers(refuseCheckout) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onOpenItem: opensScreen,
    onShop: opensScreen,
    onRetry: opensScreen,
    onBack: opensScreen,
    onItemsChange: opensScreen,
  },
})
