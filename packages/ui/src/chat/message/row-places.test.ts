import { describe, expect, test } from 'vitest'

import { createRowPlaces } from './message-row-places'

const rows = [{ key: 'newest' }, { key: 'middle' }, { key: 'oldest' }]

describe('the places of the messages in a long chat', function describePlaces() {
  test('a message that was never drawn is as high as the drawn ones on average', function guessesHeight() {
    const places = createRowPlaces()

    places.rememberRowHeight('newest', 40)
    places.rememberRowHeight('middle', 80)

    expect(places.readPlace(rows, 2)).toEqual({
      index: 2,
      offset: 120,
      length: 60,
    })
  })

  test('a message that grows while it is written moves the older ones', function followsGrowth() {
    const places = createRowPlaces()

    places.rememberRowHeight('newest', 40)
    places.readPlace(rows, 1)
    places.rememberRowHeight('newest', 100)

    expect(places.readPlace(rows, 1).offset).toBe(100)
  })

  test('drawing one more message leaves the guess for the others alone', function keepsGuess() {
    const places = createRowPlaces()

    places.rememberRowHeight('newest', 40)
    places.readPlace(rows, 2)
    places.rememberRowHeight('middle', 400)

    expect(places.readPlace(rows, 2).length).toBe(40)
  })

  test('what stands under the newest message moves all of them', function countsHeightBefore() {
    const places = createRowPlaces()

    places.rememberRowHeight('newest', 40)
    places.rememberHeightBefore(30)

    expect(places.readPlace(rows, 0).offset).toBe(30)
  })

  test('older messages that load do not move the ones that are there', function keepsPlaceOfOthers() {
    const places = createRowPlaces()

    places.rememberRowHeight('newest', 40)

    const placeBefore = places.readPlace(rows, 2)
    const withOlderOnes = [...rows, { key: 'older' }]

    expect(places.readPlace(withOlderOnes, 2)).toEqual(placeBefore)
  })
})
