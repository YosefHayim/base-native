import { CartScreen } from 'touchmade/cart-screen'

import { loadCart, saveCart } from '../data/cart-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function CartPage({ insets, openScreen, goBack }: KitScreenProps) {
  const { loaded: cart, hasFailed, tryAgain } = useLoaded(loadCart)

  function handleCheckout() {
    openScreen('checkout-screen')
  }

  function handleShop() {
    openScreen('search-screen')
  }

  if (cart == null) {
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
    <CartScreen
      currency={cart.currency}
      defaultItems={cart.items}
      delivery={cart.delivery}
      freeDeliveryFrom={cart.freeDeliveryFrom}
      insets={insets}
      onBack={goBack}
      onCheckout={handleCheckout}
      onItemsChange={saveCart}
      onShop={handleShop}
    />
  )
}
