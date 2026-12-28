import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import { Booking } from './booking'
import { bookingServer } from './booking-server'
import words from './words.json'

test('without a server the page says that the booking app is still being made, with no price and no field for an email', function asksForNothing() {
  const page = renderToStaticMarkup(<Booking bookingServer="" />)

  expect(page).toContain(words.booking.title)
  expect(page).toContain('We are still making it.')
  expect(page).not.toContain(words.booking.firstPrice)
  expect(page).not.toContain(words.booking.laterPrice)
  expect(page).not.toContain('<input')
  expect(page).not.toContain('<form')
  expect(page).not.toContain(words.booking.join)
})

test('with a server the page shows the price, asks for one email and leads to the field', function asksForOneEmail() {
  const page = renderToStaticMarkup(
    <Booking bookingServer="https://booking.test" />,
  )

  expect(page).toContain(words.booking.firstPrice)
  expect(page).toContain(words.booking.join)
  expect(page).toContain(words.news.title)
  expect(page.split('type="email"')).toHaveLength(2)
})

test('the address of the server is a whole one, without a slash at the end', function isAWholeAddress() {
  if (bookingServer == '') {
    return
  }

  expect(bookingServer.startsWith('https://')).toBe(true)
  expect(bookingServer.endsWith('/')).toBe(false)
})
