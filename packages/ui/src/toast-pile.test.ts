import { describe, expect, it } from 'vitest'

import { placeToasts, readSpreadHeight } from './toast-pile-places'

const pile = {
  toasts: [
    { id: 'export', height: 44, isCovering: true },
    { id: 'send', height: 60, isCovering: true },
    { id: 'save', height: 60, isCovering: true },
  ],
  edge: 'top',
  width: 340,
  gap: 8,
  isSpread: false,
} as const

function findPlace(places: ReturnType<typeof placeToasts>, id: string) {
  const place = places.find(function hasId(shown) {
    return shown.id == id
  })

  if (place == null) {
    throw new Error(`${id} is not in the pile`)
  }

  return place
}

// Where the upper edge of a toast is drawn, seen from the front one at the top.
function readTop(place: ReturnType<typeof findPlace>, height: number) {
  const middle = place.shift + height / 2

  return middle - (height * place.downScale) / 2
}

describe('toasts that lie in a pile', function describePile() {
  it('puts the newest in front and lets the others look out above it', function looksOut() {
    const places = placeToasts(pile)

    expect(findPlace(places, 'save').shift).toBe(0)
    expect(readTop(findPlace(places, 'send'), 60)).toBeCloseTo(-8)
    expect(readTop(findPlace(places, 'export'), 44)).toBeCloseTo(-16)
  })

  it('makes a lower toast as high as the front one', function getsHigher() {
    const place = findPlace(placeToasts(pile), 'export')

    expect(place.downScale * 44).toBeCloseTo(60)
    expect(place.acrossScale * 340).toBeCloseTo(300)
  })

  it('waits for a toast that is still on its way', function waits() {
    const [first, second, latest] = pile.toasts
    const onItsWay = { ...latest, isCovering: false }
    const places = placeToasts({ ...pile, toasts: [first, second, onItsWay] })

    expect(findPlace(places, 'send').depth).toBe(0)
  })

  it('keeps the fourth and hides it', function hidesFourth() {
    const older = { id: 'upload', height: 60, isCovering: true }
    const places = placeToasts({ ...pile, toasts: [older, ...pile.toasts] })

    expect(findPlace(places, 'upload').isSeen).toBe(false)
    expect(findPlace(places, 'export').isSeen).toBe(true)
  })

  it('stands them one after the other under a mouse', function spreads() {
    const spread = { ...pile, isSpread: true }
    const atTop = placeToasts(spread)
    const atBottom = placeToasts({ ...spread, edge: 'bottom' })

    expect(findPlace(atTop, 'send').shift).toBe(68)
    expect(findPlace(atTop, 'export').shift).toBe(136)
    expect(findPlace(atBottom, 'export').shift).toBe(-136)
    expect(readSpreadHeight(spread)).toBe(180)
  })
})
