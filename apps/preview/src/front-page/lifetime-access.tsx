import { lazy } from 'react'
import { Icon, type IconName } from 'touchmade/icon'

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

// One card holds the whole offer: the price, what becomes yours and the first
// app running.
export function LifetimeAccess() {
  const price = writeFacts(access.price)
  const priceLine = writeFacts(access.priceLine)

  let state = access.state

  if (isOnSale) {
    state = saleWords.frontState
  }

  const stateLine = `${state}. ${access.promise}`

  return (
    <section className="front-section" id="front-access">
      <OfferRules />

      <div id="front-access-card">
        <div id="front-access-words">
          <h2>{access.title}</h2>
          <p>{access.line}</p>

          <p id="front-access-price">
            <strong>{price}</strong>
            <span>{priceLine}</span>
          </p>

          <ul>
            {access.holds.map(function showHolding({ icon, name, line }) {
              return (
                <li key={name}>
                  <Icon
                    color="#b9d3c2"
                    height={22}
                    name={icon as IconName}
                    width={22}
                  />
                  <span>
                    <b>{name}</b>
                    {line}
                  </span>
                </li>
              )
            })}
          </ul>

          {isOnSale && <BuyButton />}
          {isOnSale == false && (
            <ActionLink href="/pricing" label={access.button} size="lg" />
          )}
          <p id="front-access-state">{stateLine}</p>
          <p id="front-access-terms">{access.terms}</p>
        </div>

        <WhenInReach height={PHONE_HEIGHT}>
          <BookingPhone />
        </WhenInReach>
      </div>

      <OtherPrices />
    </section>
  )
}
