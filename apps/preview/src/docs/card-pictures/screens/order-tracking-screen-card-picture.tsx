import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import shop from '@/copy/buying-flow.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { listStopsWithSigns } from '@/docs/example-apps/shop-example'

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
