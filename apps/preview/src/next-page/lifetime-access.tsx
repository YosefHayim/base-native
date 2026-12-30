import { lazy } from 'react'

import { ActionLink } from '@/docs/shell/action-link'
import { writeFacts } from '@/legal/facts'

import { OfferRules } from './offer-rules'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { access } = words

const PASS_HEIGHT = 430
const PHONES_HEIGHT = 500

const AccessPass = lazy(async function loadPass() {
  return { default: (await import('./access-pass')).AccessPass }
})

const BookingPhones = lazy(async function loadPhones() {
  return { default: (await import('./booking-phones')).BookingPhones }
})

export function LifetimeAccess() {
  const priceLine = writeFacts(access.priceLine)
  const price = writeFacts(access.price)

  return (
    <section className="rows-section" id="next-access">
      <OfferRules />

      <div id="next-access-offer">
        <div id="next-access-words">
          <h2>{access.title}</h2>
          <p className="next-line">{access.line}</p>

          <p id="next-access-price">
            <strong>{price}</strong>
            <span>{priceLine}</span>
          </p>
          <p id="next-access-terms">{access.terms}</p>

          <ActionLink href="/pricing" label={access.button} size="lg" />
          <p id="next-access-state">{access.state}</p>
        </div>

        <WhenInReach height={PASS_HEIGHT}>
          <AccessPass />
        </WhenInReach>
      </div>

      <div id="next-access-first">
        <h3>{access.firstTitle}</h3>
        <p className="next-line">{access.firstLine}</p>
      </div>

      <WhenInReach height={PHONES_HEIGHT}>
        <BookingPhones />
      </WhenInReach>
    </section>
  )
}
