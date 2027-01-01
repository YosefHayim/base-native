import { expect, test } from 'vitest'

import { type DialogPlaces, pickToastPlace, readCoveredHeight } from './places'

const GAP = 16
const TOAST_HEIGHT = 46

// A card of 200 in the middle of a small phone.
const smallPhone: DialogPlaces = {
  windowHeight: 568,
  keyboardTop: null,
  cardTop: 184,
  cardBottom: 384,
  headingBottom: 230,
  footerTop: 324,
  barAtTop: 0,
  barAtBottom: 0,
}

const tallDialog: DialogPlaces = {
  ...smallPhone,
  cardTop: 20,
  cardBottom: 548,
  headingBottom: 66,
  footerTop: 488,
}

const oneToast = {
  wantedEdge: 'bottom',
  toastsHeight: TOAST_HEIGHT,
  gap: GAP,
  topInset: 0,
  bottomInset: 0,
} as const

test('a toast from a dialog stands at the edge of the window, under the card', function standsUnderTheCard() {
  expect(pickToastPlace({ ...oneToast, dialog: smallPhone })).toEqual({
    edge: 'bottom',
    distance: GAP,
  })
})

test('the keyboard takes the room under the card, so the toast moves above it', function movesAboveTheCard() {
  const dialog = { ...smallPhone, keyboardTop: 352 }

  expect(pickToastPlace({ ...oneToast, dialog })).toEqual({
    edge: 'top',
    distance: GAP,
  })
})

test('a toast that belongs at the top moves under the card when the top is full', function movesUnderTheCard() {
  const dialog = { ...smallPhone, cardTop: 40, cardBottom: 240 }

  expect(pickToastPlace({ ...oneToast, dialog, wantedEdge: 'top' }).edge).toBe(
    'bottom',
  )
})

test('a toast above the keyboard stands directly over it, without room for the home indicator', function standsOnTheKeyboard() {
  const dialog = { ...smallPhone, cardBottom: 200, keyboardTop: 352 }

  expect(pickToastPlace({ ...oneToast, dialog, bottomInset: 34 })).toEqual({
    edge: 'bottom',
    distance: 568 - 352 + GAP,
  })
})

test('on a page the toasts rise by what the keyboard covers of it', function risesOnAPage() {
  expect(readCoveredHeight(874, 539)).toBe(335)
  expect(readCoveredHeight(874, null)).toBe(0)
})

test('a page that Android already made shorter keeps its toasts at its own bottom', function countsTheKeyboardOnce() {
  expect(readCoveredHeight(520, 539)).toBe(0)
})

test('on Android a toast stays clear of the bars of the phone, also when the app names no insets', function staysClearOfTheBars() {
  const dialog = { ...smallPhone, barAtTop: 40, barAtBottom: 48 }

  expect(pickToastPlace({ ...oneToast, dialog })).toEqual({
    edge: 'bottom',
    distance: 48 + GAP,
  })
  expect(pickToastPlace({ ...oneToast, dialog, wantedEdge: 'top' })).toEqual({
    edge: 'top',
    distance: 40 + GAP,
  })
})

test('with no room around a tall dialog the toast lies over the message, between its buttons', function liesOverTheMessage() {
  const { edge, distance } = pickToastPlace({ ...oneToast, dialog: tallDialog })

  expect(edge).toBe('top')
  expect(distance).toBeGreaterThanOrEqual(tallDialog.headingBottom)
  expect(distance + TOAST_HEIGHT).toBeLessThanOrEqual(tallDialog.footerTop)
})

test('toasts too high for any free room still leave the footer of the dialog free', function leavesTheFooterFree() {
  const toastsHeight = 440
  const { distance } = pickToastPlace({
    ...oneToast,
    dialog: tallDialog,
    toastsHeight,
    topInset: 59,
  })

  expect(distance + toastsHeight).toBeLessThanOrEqual(tallDialog.footerTop)
})
