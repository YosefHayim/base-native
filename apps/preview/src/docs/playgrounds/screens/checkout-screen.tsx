import { CartScreen } from 'touchmade/cart-screen'
import { CheckoutScreen, type PaymentAnswer } from 'touchmade/checkout-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'
import shop from '@/copy/buying-flow.json'
import copy from '@/copy/checkout-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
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

interface ExampleAnswer {
  askServer: () => Promise<PaymentAnswer>
  handlerName: 'pay' | 'checkPayment'
  // What the code under the phone shows for it.
  line: string
}

function createAnswer({ askServer, handlerName, line }: ExampleAnswer) {
  function answer() {
    return askServer()
  }

  runsLine(answer, { handlerName, line, uses: CheckoutScreen })

  return answer
}

const PAID_LINE = "return Promise.resolve({ status: 'paid' } as const)"

const paysAtOnce = createAnswer({
  askServer: exampleShop.takesPayment,
  handlerName: 'pay',
  line: PAID_LINE,
})

const isDeclined = createAnswer({
  askServer: exampleShop.declinesPayment,
  handlerName: 'pay',
  line: "return Promise.resolve({ status: 'declined', message: 'Your bank declined this card.' } as const)",
})

const neverAnswers = createAnswer({
  askServer: exampleShop.neverAnswers,
  handlerName: 'pay',
  line: 'return new Promise<never>(() => {})',
})

const losesConnection = createAnswer({
  askServer: exampleShop.losesConnection,
  handlerName: 'pay',
  line: "return Promise.reject(new Error('No connection'))",
})

const wasPaid = createAnswer({
  askServer: exampleShop.takesPayment,
  handlerName: 'checkPayment',
  line: PAID_LINE,
})

const neverArrived = createAnswer({
  askServer: exampleShop.neverGotPayment,
  handlerName: 'checkPayment',
  line: "return Promise.resolve({ status: 'not-charged' } as const)",
})

const isStillUnsure = createAnswer({
  askServer: exampleShop.stillLooksForPayment,
  handlerName: 'checkPayment',
  line: "return Promise.resolve({ status: 'unsure' } as const)",
})

const [home, studio] = shop.addresses
const [post, bike] = shop.deliveries
const [visa, mastercard] = shop.payments

export const checkoutScreenPlayground = createPlayground({
  control: CheckoutScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...shopKitParts,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    CartScreen,
    OrderTrackingScreen,
    ScreenRow,
    ScreenRowGroup,
  ],
  importsByPath: { 'touchmade/checkout-screen': { CheckoutScreen } },
  isScreen: true,
  start: (
    <CheckoutScreen
      address={home ?? null}
      amounts={copy.playgroundAmounts}
      currency={shop.currency}
      delivery={post ?? null}
      locale={shop.locale}
      orderId={shop.orderId}
      payment={visa ?? null}
      onAddress={exampleApp.opensAnotherScreen}
      onCheckPayment={wasPaid}
      onDelivery={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onPay={paysAtOnce}
      onPayment={exampleApp.opensAnotherScreen}
      onTrack={exampleApp.opensAnotherScreen}
    />
  ),
  leavesOut: [
    'defaultPaymentState',
    'orderId',
    'onAddress',
    'onDelivery',
    'onPayment',
    'onDone',
  ],
  kinds: {
    currency: {
      type: 'examples',
      examples: { EUR: 'EUR', USD: 'USD', JPY: 'JPY' },
    },
    locale: {
      type: 'examples',
      examples: { 'en-IE': 'en-IE', 'de-DE': 'de-DE', 'en-US': 'en-US' },
    },
    amounts: {
      type: 'examples',
      examples: {
        [copy.oneThing]: copy.playgroundAmounts,
        [copy.withCoupon]: copy.couponAmounts,
      },
    },
    address: {
      type: 'examples',
      examples: {
        [copy.home]: home,
        [copy.studio]: studio,
        [copy.nothing]: null,
      },
    },
    delivery: {
      type: 'examples',
      examples: {
        [copy.post]: post,
        [copy.bike]: bike,
        [copy.nothing]: null,
      },
    },
    payment: {
      type: 'examples',
      examples: { Visa: visa, Mastercard: mastercard, [copy.nothing]: null },
    },
    onPay: {
      type: 'examples',
      examples: {
        [en.answerWorks]: paysAtOnce,
        [en.answerWrong]: isDeclined,
        [en.answerWaits]: neverAnswers,
        [en.answerFails]: losesConnection,
      },
    },
    onCheckPayment: {
      type: 'examples',
      examples: {
        [en.answerWorks]: wasPaid,
        [copy.neverArrived]: neverArrived,
        [copy.stillUnsure]: isStillUnsure,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onPaymentChange: opensScreen,
    onTrack: opensScreen,
    onRetry: opensScreen,
    onBack: opensScreen,
    onCopy: opensScreen,
  },
})
