import { CheckoutScreen } from 'touchmade/checkout-screen'

import copy from '@/copy/checkout-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  ExampleCheckout,
  exampleOrder,
  exampleShop,
} from '@/docs/example-apps/shop-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const pay: ScreenStep[] = [{ press: copy.payButton }]

export function CheckoutScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.readyLine} name={copy.states.ready}>
        <ExampleCheckout />
      </ScreenState>
      <ScreenState
        line={copy.states.missingLine}
        name={copy.states.missing}
        steps={pay}
      >
        <ExampleCheckout payment={null} />
      </ScreenState>
      <ScreenState
        line={copy.states.payingLine}
        name={copy.states.paying}
        steps={pay}
      >
        <ExampleCheckout onPay={exampleShop.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.declinedLine}
        name={copy.states.declined}
        steps={pay}
      >
        <ExampleCheckout onPay={exampleShop.declinesPayment} />
      </ScreenState>
      <ScreenState
        line={copy.states.unsureLine}
        name={copy.states.unsure}
        steps={pay}
      >
        <ExampleCheckout
          onCheckPayment={exampleShop.stillLooksForPayment}
          onPay={exampleShop.losesConnection}
        />
      </ScreenState>
      <ScreenState line={copy.states.paidLine} name={copy.states.paid}>
        <ExampleCheckout
          defaultPaymentState={{
            status: 'paid',
            orderId: exampleOrder.orderId,
            attempt: 1,
            total: copy.paidCents,
          }}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.offlineLine}
        name={copy.states.offline}
        steps={pay}
      >
        <ExampleCheckout status="offline" />
      </ScreenState>
      <ScreenState line={copy.states.loadingLine} name={copy.states.loading}>
        <CheckoutScreen
          {...exampleOrder}
          status="loading"
          onBack={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.failedLine} name={copy.states.failed}>
        <CheckoutScreen
          {...exampleOrder}
          status="failed"
          onBack={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.losesConnection}
        />
      </ScreenState>
    </ScreenStates>
  )
}
