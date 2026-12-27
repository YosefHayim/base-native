import { OrderTrackingScreen } from 'base-native/order-tracking-screen'

import shop from '@/copy/buying-flow.json'

import { listStopsWithSigns } from '../shop-example'
import { ScreenSample } from './screen-sample'

export function OrderTrackingScreenSample() {
  return (
    <ScreenSample>
      <OrderTrackingScreen
        arrival={shop.lateArrival}
        currentStopId="depot"
        orderNumber={shop.orderId}
        stops={listStopsWithSigns('depot')}
      />
    </ScreenSample>
  )
}
