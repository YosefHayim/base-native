import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import { HoverLink } from '@/docs/shell/hover-link'
import { PhoneStage } from '@/docs/stages/phone-stage'
import { legalFacts, writeFacts } from '@/legal/facts'

import { ClientScreen } from './client-screen'
import { focusOnNews } from './focus-on-news'
import { News } from './news'
import { OwnerScreen } from './owner-screen'
import { firstVisit } from './salon'
import { SalonSlots } from './salon-slots'
import { WhenNear } from './when-near'
import words from './words.json'

const { booking } = words
const PHONE_SIDE = 290
const PHONE_HEIGHT = 613

// The one thing that will cost money: both phones of the app, sharing the same
// visit, and the waiting list.
export function Booking() {
  return (
    <>
      <BookingApp />
      <News />
    </>
  )
}

function BookingApp() {
  const [visit, setVisit] = useState(firstVisit)

  return (
    <section id="rows-booking">
      <div id="rows-booking-words">
        <h2>
          {booking.title}
          <span>{booking.titleEnd}</span>
        </h2>
        <p>{booking.line}</p>

        <dl>
          <div>
            <dt>{writeFacts(booking.firstPriceLine)}</dt>
            <dd>{legalFacts.firstPrice}</dd>
          </div>
          <div data-later="">
            <dt>{booking.laterPriceLine}</dt>
            <dd>{legalFacts.laterPrice}</dd>
          </div>
        </dl>
        <div id="rows-booking-next">
          <div id="rows-booking-join">
            <Button
              entrance="none"
              label={booking.join}
              onPress={focusOnNews}
            />
          </div>
          <HoverLink
            href="/pricing"
            hoveredStyle={looks.hoveredLink}
            style={looks.link}
          >
            <Text style={looks.linkWords}>{booking.pricing}</Text>
          </HoverLink>
        </div>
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

const looks = StyleSheet.create({
  link: {
    minHeight: 44,
    justifyContent: 'center',
  },
  hoveredLink: {
    opacity: 0.7,
  },
  linkWords: {
    color: design.foreground,
    fontSize: 17,
    lineHeight: 26,
    textDecorationLine: 'underline',
  },
})
