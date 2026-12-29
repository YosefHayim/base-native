import type { ComponentProps } from 'react'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import shop from '@/copy/buying-flow.json'
import copy from '@/copy/order-tracking-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  doorstepProof,
  listStopsWithSigns,
  trackedThings,
  trackingArrivals,
} from '@/docs/example-apps/shop-example'
import { DeliveryMapPicture } from '@/docs/example-apps/shop-pictures'

const attention = {
  ...shop.attention,
  onPress: exampleApp.opensAnotherScreen,
}

export function OrderTrackingScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.lateLine} name={copy.states.late}>
        <ExampleTracking currentStopId="depot" updatedAt="Wed 22:05" />
      </ScreenState>
      <ScreenState line={copy.states.vanLine} name={copy.states.van}>
        <ExampleTracking
          courier={shop.courier}
          currentStopId="van"
          map={<DeliveryMapPicture />}
          updatedAt="10:12"
        />
      </ScreenState>
      <ScreenState line={copy.states.missedLine} name={copy.states.missed}>
        <ExampleTracking
          arrival={shop.attentionArrival}
          attention={attention}
          currentStopId="depot"
          updatedAt="10:40"
        />
      </ScreenState>
      <ScreenState line={copy.states.arrivedLine} name={copy.states.arrived}>
        <ExampleTracking
          currentStopId="door"
          proof={doorstepProof}
          updatedAt="10:38"
        />
      </ScreenState>
      <ScreenState line={copy.states.unknownLine} name={copy.states.unknown}>
        <ExampleTracking currentStopId="customs" updatedAt="10:12" />
      </ScreenState>
      <ScreenState line={copy.states.offlineLine} name={copy.states.offline}>
        <ExampleTracking
          courier={shop.courier}
          currentStopId="van"
          status="offline"
          updatedAt="10:12"
        />
      </ScreenState>
      <ScreenState line={copy.states.loadingLine} name={copy.states.loading}>
        <ExampleTracking currentStopId="packed" status="loading" />
      </ScreenState>
      <ScreenState line={copy.states.failedLine} name={copy.states.failed}>
        <ExampleTracking currentStopId="packed" status="failed" />
      </ScreenState>
    </ScreenStates>
  )
}

type TrackingSettings = ComponentProps<typeof OrderTrackingScreen>

type ExampleTrackingProps = Pick<TrackingSettings, 'currentStopId'> &
  Partial<TrackingSettings>

function ExampleTracking({ currentStopId, ...changes }: ExampleTrackingProps) {
  return (
    <OrderTrackingScreen
      arrival={trackingArrivals[currentStopId] ?? shop.arrival}
      currentStopId={currentStopId}
      orderNumber={shop.orderId}
      stops={listStopsWithSigns(currentStopId)}
      things={trackedThings}
      onBack={exampleApp.opensAnotherScreen}
      onCall={exampleApp.opensAnotherScreen}
      onHelp={exampleApp.opensAnotherScreen}
      onMessage={exampleApp.opensAnotherScreen}
      onRefresh={exampleApp.saysYes}
      onRetry={exampleApp.losesConnection}
      {...changes}
    />
  )
}
