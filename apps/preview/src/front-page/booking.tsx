import { useState } from 'react'
import { Button } from 'touchmade/button'

import { PhoneStage } from '@/docs/phone-stage'

import { ClientScreen } from './client-screen'
import { focusOnNews } from './focus-on-news'
import { News } from './news'
import { OwnerScreen } from './owner-screen'
import { firstVisit } from './salon'
import { SalonSlots } from './salon-slots'
import { WhenNear } from './when-near'
import words from './words.json'

interface BookingProps {
  // Empty as long as no server can take an email.
  bookingServer: string
}

const { booking } = words
const PHONE_SIDE = 290
const PHONE_HEIGHT = 613

// The one thing that will cost money: both phones of a finished app, sharing
// the same visit, and the waiting list once there is one.
export function Booking({ bookingServer }: BookingProps) {
  const hasWaitingList = bookingServer != ''

  return (
    <>
      <BookingApp hasWaitingList={hasWaitingList} />
      {hasWaitingList && <News bookingServer={bookingServer} />}
    </>
  )
}

function BookingApp({ hasWaitingList }: { hasWaitingList: boolean }) {
  const [visit, setVisit] = useState(firstVisit)

  return (
    <section id="rows-booking">
      <div id="rows-booking-words">
        <h2>
          {booking.title}
          <span>{booking.titleEnd}</span>
        </h2>
        <p>{booking.line}</p>

        {hasWaitingList && (
          <>
            <dl>
              <div>
                <dt>{booking.firstPriceLine}</dt>
                <dd>{booking.firstPrice}</dd>
              </div>
              <div data-later="">
                <dt>{booking.laterPriceLine}</dt>
                <dd>{booking.laterPrice}</dd>
              </div>
            </dl>
            <div id="rows-booking-join">
              <Button
                entrance="none"
                label={booking.join}
                onPress={focusOnNews}
              />
            </div>
          </>
        )}
      </div>

      <div id="rows-booking-phones">
        <figure>
          <WhenNear style={{ width: PHONE_SIDE, height: PHONE_HEIGHT }}>
            <PhoneStage device="iphone" width={PHONE_SIDE}>
              <ClientScreen visit={visit} onVisitChange={setVisit}>
                <SalonSlots visit={visit} onVisitChange={setVisit} />
              </ClientScreen>
            </PhoneStage>
          </WhenNear>
          <figcaption>{booking.clientApp}</figcaption>
        </figure>
        <figure>
          <WhenNear style={{ width: PHONE_SIDE, height: PHONE_HEIGHT }}>
            <PhoneStage device="iphone" width={PHONE_SIDE}>
              <OwnerScreen visit={visit} />
            </PhoneStage>
          </WhenNear>
          <figcaption>{booking.ownerApp}</figcaption>
        </figure>
      </div>
    </section>
  )
}
