import { type MouseEvent, useState } from 'react'

import { buyRules } from './buy-rules'
import { CHECKOUT_LINK } from './checkout-link'
import { type CheckoutMoment, openCheckout } from './open-checkout'
import words from './words.json'

// The real key that opens Polar's checkout over our page. It is a plain link,
// so it also leads there without scripts.
export function BuyButton() {
  const [moment, setMoment] = useState<CheckoutMoment>('idle')

  function handlePress(event: MouseEvent<HTMLAnchorElement>) {
    // Somebody who asks for a new tab gets one.
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      return
    }

    event.preventDefault()

    if (moment == 'opening') {
      return
    }

    void openCheckout({
      isOnline: navigator.onLine,
      loadWindow: loadCheckoutWindow,
      removeWindow: removeCheckoutWindow,
      showMoment: setMoment,
    })
  }

  return (
    <div className="buy">
      <style>{buyRules}</style>
      <a
        aria-busy={moment == 'opening'}
        className="buy-key"
        href={CHECKOUT_LINK}
        onClick={handlePress}
      >
        <span>{words.button}</span>
      </a>
      <p className="buy-state" role="status">
        {moment == 'opening' && words.opening}
        {moment == 'closed' && words.closed}
        {moment == 'offline' && words.offline}
        {moment == 'failed' && (
          <>
            {words.failed}
            <a href={CHECKOUT_LINK}>{words.openInstead}</a>
          </>
        )}
      </p>
    </div>
  )
}

// Loaded on the first press, so no page carries the code of Polar.
async function loadCheckoutWindow() {
  const { PolarEmbedCheckout } = await import('@polar-sh/checkout/embed')
  const pageTheme = document.documentElement.getAttribute('data-theme')

  let theme: 'light' | 'dark' = 'light'

  if (pageTheme == 'dark') {
    theme = 'dark'
  }

  return PolarEmbedCheckout.create(CHECKOUT_LINK, { theme })
}

// Polar gives no handle on a window that never loaded, so its frame, its
// spinner and its scroll lock are taken away by hand.
function removeCheckoutWindow() {
  const frames = document.querySelectorAll(`iframe[src^="${CHECKOUT_LINK}"]`)

  for (const frame of frames) {
    frame.remove()
  }

  document.querySelector('.polar-loader-spinner')?.parentElement?.remove()
  document.body.classList.remove('polar-no-scroll')
}
