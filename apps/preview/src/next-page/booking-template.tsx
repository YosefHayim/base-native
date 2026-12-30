import { lazy } from 'react'

import { ActionLink } from '@/docs/shell/action-link'

import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { booking } = words

const PHONES_HEIGHT = 500

const BookingPhones = lazy(async function loadPhones() {
  return { default: (await import('./booking-phones')).BookingPhones }
})

export function BookingTemplate() {
  return (
    <section className="rows-section" id="next-booking">
      <div id="next-booking-words">
        <h2>{booking.title}</h2>
        <p className="next-line">{booking.line}</p>
        <p id="next-price">
          <strong>{booking.price}</strong>
          <span>{booking.priceLine}</span>
        </p>
        <ActionLink href="/pricing" label={booking.button} size="lg" />
      </div>

      <WhenInReach height={PHONES_HEIGHT}>
        <BookingPhones />
      </WhenInReach>
    </section>
  )
}
