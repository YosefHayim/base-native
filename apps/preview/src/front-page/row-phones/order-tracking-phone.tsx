import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import shop from '@/copy/buying-flow.json'
import { listStopsWithSigns } from '@/docs/shop-example'

import { RowPhone } from './row-phone'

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
