import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import shop from '@/copy/buying-flow.json'

import { listStopsWithSigns } from '../shop-example'
import { ScreenCardPicture } from './screen-card-picture'

export function OrderTrackingScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <OrderTrackingScreen
        arrival={shop.lateArrival}
        currentStopId="depot"
        orderNumber={shop.orderId}
        stops={listStopsWithSigns('depot')}
      />
    </ScreenCardPicture>
  )
}
