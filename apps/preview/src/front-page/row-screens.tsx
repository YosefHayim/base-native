import type { ReactNode } from 'react'
import { CallScreen } from 'touchmade/call-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import { UnlockScreen } from 'touchmade/unlock-screen'

import shop from '@/copy/buying-flow.json'
import callCopy from '@/copy/incoming-call-screen.json'
import unlockCopy from '@/copy/unlock-screen.json'
import { NoaInHerStudio, YouAtHome } from '@/docs/call-pictures-example'
import { exampleApp } from '@/docs/example-app'
import { InboxExample } from '@/docs/inbox-example'
import {
  FULL_PHONE_INSETS,
  type PhoneKind,
  PhoneStage,
} from '@/docs/phone-stage'
import { ProfileExample } from '@/docs/profile-example'
import { SettingsExample, useExampleSettings } from '@/docs/settings-example'
import { ExampleCheckout, listStopsWithSigns } from '@/docs/shop-example'
import { StudioDashboard } from '@/pages/dashboard-screen-studio'
import { ExamplePaywall } from '@/pages/paywall-screen-preview'

// As high as the row it stands in, which is 500 pixels.
export const ROW_PHONE_WIDTH = 236
export const ROW_PHONE_HEIGHT = 499

interface RowPhoneProps {
  device: PhoneKind
  children: ReactNode
}

function RowPhone({ device, children }: RowPhoneProps) {
  return (
    <PhoneStage device={device} width={ROW_PHONE_WIDTH}>
      {children}
    </PhoneStage>
  )
}

export function CheckoutPhone() {
  return (
    <RowPhone device="iphone">
      <ExampleCheckout />
    </RowPhone>
  )
}

export function InboxPhone() {
  return (
    <RowPhone device="android">
      <InboxExample />
    </RowPhone>
  )
}

export function ProfilePhone() {
  return (
    <RowPhone device="iphone">
      <ProfileExample />
    </RowPhone>
  )
}

export function DashboardPhone() {
  return (
    <RowPhone device="android">
      <StudioDashboard lead="money" />
    </RowPhone>
  )
}

export function CallPhone() {
  return (
    <PhoneStage
      device="iphone"
      hasLightSigns={true}
      isFull={true}
      width={ROW_PHONE_WIDTH}
    >
      <CallScreen
        insets={FULL_PHONE_INSETS}
        person={{ name: callCopy.person }}
        theirVideo={<NoaInHerStudio />}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onFlipCamera={exampleApp.opensAnotherScreen}
      />
    </PhoneStage>
  )
}

export function UnlockPhone() {
  return (
    <RowPhone device="android">
      <UnlockScreen
        kind="pin"
        person={{ name: unlockCopy.person }}
        onNotMe={exampleApp.opensAnotherScreen}
        onUnlock={exampleApp.saysYes}
        onUsePassword={exampleApp.opensAnotherScreen}
      />
    </RowPhone>
  )
}

export function PaywallPhone() {
  return (
    <RowPhone device="iphone">
      <ExamplePaywall />
    </RowPhone>
  )
}

export function SettingsPhone() {
  const settings = useExampleSettings()

  return (
    <RowPhone device="iphone">
      <SettingsExample settings={settings} />
    </RowPhone>
  )
}

export function OrderTrackingPhone() {
  return (
    <RowPhone device="android">
      <OrderTrackingScreen
        arrival={shop.lateArrival}
        currentStopId="depot"
        orderNumber={shop.orderId}
        stops={listStopsWithSigns('depot')}
      />
    </RowPhone>
  )
}
