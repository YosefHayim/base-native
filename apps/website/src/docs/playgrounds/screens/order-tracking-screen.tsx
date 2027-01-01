import { CartScreen } from 'touchmade/cart-screen'
import { CheckoutScreen } from 'touchmade/checkout-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import shop from '@/copy/buying-flow.json'
import copy from '@/copy/order-tracking-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { listKnownStops } from '@/docs/example-apps/shop-example'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { shopKitParts } from '@/walks/shop-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const orderTrackingScreenPlayground = createPlayground({
  control: OrderTrackingScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...shopKitParts,
    CartScreen,
    CheckoutScreen,
    ScreenRow,
    ScreenRowGroup,
  ],
  importsByPath: {
    'touchmade/order-tracking-screen': { OrderTrackingScreen },
  },
  isScreen: true,
  start: (
    <OrderTrackingScreen
      arrival={shop.lateArrival}
      currentStopId="depot"
      orderNumber={shop.orderId}
      stops={listKnownStops('depot')}
      things={shop.things}
      updatedAt="10:12"
      onHelp={exampleApp.opensAnotherScreen}
      onRefresh={exampleApp.saysYes}
    />
  ),
  leavesOut: ['stops', 'things', 'attention', 'proof', 'map'],
  kinds: {
    currentStopId: {
      type: 'examples',
      examples: { packed: 'packed', depot: 'depot', van: 'van', door: 'door' },
    },
    arrival: {
      type: 'examples',
      examples: {
        [copy.onTime]: shop.arrival,
        [copy.states.late]: shop.lateArrival,
      },
    },
    courier: {
      type: 'examples',
      examples: { [copy.known]: shop.courier, [copy.unknown]: undefined },
    },
    onRefresh: {
      type: 'examples',
      examples: {
        [en.answerWorks]: exampleApp.saysYes,
        [en.answerFails]: exampleApp.losesConnection,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onCall: opensScreen,
    onMessage: opensScreen,
    onHelp: opensScreen,
    onRetry: opensScreen,
    onCopy: opensScreen,
    onBack: opensScreen,
  },
})
