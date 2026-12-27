import { CartScreen } from 'base-native/cart-screen'
import type { ComponentProps } from 'react'

import shop from '@/copy/buying-flow.json'
import copy from '@/copy/cart-screen.json'
import { exampleApp } from '@/docs/example-app'
import { ScreenState, ScreenStates } from '@/docs/screen-states'
import { exampleShop, shopItems } from '@/docs/shop-example'

const bowlAndApron = shopItems.slice(0, 2)

export function CartScreenPreview() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.changedLine}
        name={copy.states.changed}
        steps={[{ press: 'One more: Speckled bowl' }]}
      >
        <ExampleCart />
      </ScreenState>
      <ScreenState
        line={copy.states.removedLine}
        name={copy.states.removed}
        steps={[{ press: 'Remove Linen apron' }]}
      >
        <ExampleCart />
      </ScreenState>
      <ScreenState line={copy.states.couponLine} name={copy.states.coupon}>
        <ExampleCart
          defaultCoupon={copy.exampleCoupon}
          defaultItems={bowlAndApron}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.uncheckedLine}
        name={copy.states.unchecked}
      >
        <ExampleCart
          defaultCoupon={copy.exampleCoupon}
          defaultItems={bowlAndApron}
          onCheckCoupon={exampleShop.cannotCheckCoupon}
        />
      </ScreenState>
      <ScreenState line={copy.states.emptyLine} name={copy.states.empty}>
        <ExampleCart defaultItems={[]} />
      </ScreenState>
      <ScreenState line={copy.states.loadingLine} name={copy.states.loading}>
        <ExampleCart status="loading" />
      </ScreenState>
      <ScreenState line={copy.states.failedLine} name={copy.states.failed}>
        <ExampleCart status="failed" />
      </ScreenState>
      <ScreenState
        line={copy.states.offlineLine}
        name={copy.states.offline}
        steps={[{ press: 'Check out' }]}
      >
        <ExampleCart defaultItems={bowlAndApron} status="offline" />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleCartProps = Pick<
  ComponentProps<typeof CartScreen>,
  'defaultCoupon' | 'defaultItems' | 'onCheckCoupon' | 'status'
>

function ExampleCart({
  defaultItems = shopItems,
  onCheckCoupon = exampleShop.checkCoupon,
  ...state
}: ExampleCartProps) {
  return (
    <CartScreen
      {...state}
      currency={shop.currency}
      defaultItems={defaultItems}
      delivery={shop.deliveryCents}
      freeDeliveryFrom={shop.freeDeliveryFrom}
      locale={shop.locale}
      onBack={exampleApp.opensAnotherScreen}
      onCheckCoupon={onCheckCoupon}
      onCheckout={exampleApp.saysYes}
      onRetry={exampleApp.losesConnection}
      onShop={exampleApp.opensAnotherScreen}
    />
  )
}
