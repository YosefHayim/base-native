import { describe, expect, it } from 'vitest'

import { rowPlaces } from '@/pricing/booking-app/screens'
import {
  findLapPlace,
  findNextScreen,
  findWay,
  listShownPlaces,
  pickShownPlaces,
  readRowPlace,
} from './places'

describe('the endless row of screens', function describeRow() {
  it('starts again after the last screen, in both directions', function checkLaps() {
    expect(findLapPlace(rowPlaces.length)).toBe(0)
    expect(findLapPlace(-1)).toBe(rowPlaces.length - 1)
  })

  it('never keeps more than ten screens alive', function checkCount() {
    expect(pickShownPlaces(3.4, 30).count).toBe(10)
  })

  it('has a screen ready on both sides of the window', function checkSpares() {
    const places = listShownPlaces(pickShownPlaces(2.5, 4))

    expect(places).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('goes on with the left arrow when the page reads from right to left', function checkArrows() {
    expect(findWay('ArrowRight', 1)).toBe(1)
    expect(findWay('ArrowLeft', -1)).toBe(1)
    expect(findWay('ArrowRight', -1)).toBe(-1)
    expect(findWay('Enter', 1)).toBeNull()
  })

  it('walks from the last screen of the client to the first of the owner', function checkWalk() {
    const ownerSide = rowPlaces.findIndex(function isOwnerSide(place) {
      return place.kind == 'side' && place.side == 'owner'
    })

    const nextPlace = readRowPlace(findNextScreen(ownerSide - 1, 1))

    expect(nextPlace.kind).toBe('screen')
    expect(nextPlace.side).toBe('owner')
  })
})
