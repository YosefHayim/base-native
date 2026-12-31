import { lazy } from 'react'

import { ActionLink } from '@/docs/shell/action-link'
import { writeFacts } from '@/legal/facts'
import { BuyButton } from '@/sale/buy-button'
import { isOnSale } from '@/sale/checkout-link'
import saleWords from '@/sale/words.json'

import { OfferRules } from './offer-rules'
import { OtherPrices } from './other-prices'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { access } = words

const PHONE_HEIGHT = 630

const BookingPhone = lazy(async function loadPhone() {
  return { default: (await import('./booking-phones')).BookingPhone }
})

// One card holds the whole offer: the price, and a premium app running.
export function LifetimeAccess() {
  const price = writeFacts(access.price)

  let state = access.state

  if (isOnSale) {
    state = saleWords.frontState
  }

  return (
    <section className="front-section" id="front-access">
      <OfferRules />

      <div id="front-access-card">
        <div id="front-access-words">
          <h2>{access.title}</h2>
          <p>{access.line}</p>

          <p id="front-access-price">
            <strong>{price}</strong>
            <span>{access.priceLine}</span>
          </p>

          {isOnSale && <BuyButton />}
          {isOnSale == false && (
            <ActionLink href="/pricing" label={access.button} size="lg" />
          )}
          <p id="front-access-state">{state}</p>
        </div>

        <WhenInReach height={PHONE_HEIGHT}>
          <BookingPhone />
        </WhenInReach>
      </div>

      <OtherPrices />
    </section>
  )
}
