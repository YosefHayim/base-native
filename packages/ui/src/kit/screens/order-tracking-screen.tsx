import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import { loadTrackedOrder } from '../data/order-tracking-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function OrderTrackingPage({
  insets,
  openScreen,
  goBack,
}: KitScreenProps) {
  const {
    loaded: order,
    setLoaded,
    hasFailed,
    tryAgain,
  } = useLoaded(loadTrackedOrder)

  async function handleRefresh() {
    setLoaded(await loadTrackedOrder())
  }

  function handleMessage() {
    openScreen('conversation-screen')
  }

  function handleHelp() {
    openScreen('help-screen')
  }

  if (order == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <OrderTrackingScreen
      arrival={order.arrival}
      courier={order.courier}
      currentStopId={order.currentStopId}
      insets={insets}
      orderNumber={order.orderNumber}
      stops={order.stops}
      things={order.things}
      onBack={goBack}
      onHelp={handleHelp}
      onMessage={handleMessage}
      onRefresh={handleRefresh}
    />
  )
}
