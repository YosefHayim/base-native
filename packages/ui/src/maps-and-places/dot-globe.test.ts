import { describe, expect, test } from 'vitest'

import {
  approachPlace,
  type BallPoint,
  findArcPoint,
  findPlaceAt,
  isHidden,
  listArcPoints,
  listLandDots,
  placeOnBall,
  pushTurn,
  turnBall,
} from './dot-globe-sphere'

const lisbon = { latitude: 38.72, longitude: -9.14 }
const tokyo = { latitude: 35.68, longitude: 139.69 }
const losAngeles = { latitude: 34.05, longitude: -118.24 }
const fiji = { latitude: -18.14, longitude: 178.44 }
const samoa = { latitude: -13.83, longitude: -171.77 }

function measureHeight({ right, down, near }: BallPoint): number {
  return Math.hypot(right, down, near)
}

describe('where a place stands', function placesStand() {
  test('the place that the globe is turned to is exactly in the middle', function standsInTheMiddle() {
    for (const place of [lisbon, tokyo, fiji]) {
      const point = turnBall(placeOnBall(place), place)

      expect(point.right).toBeCloseTo(0, 9)
      expect(point.down).toBeCloseTo(0, 9)
      expect(point.near).toBeCloseTo(1, 9)
    }
  })

  test('north is up and east is right', function standsTheRightWay() {
    const south = { latitude: 20, longitude: -9.14 }
    const west = { latitude: 38.72, longitude: -30 }

    expect(turnBall(placeOnBall(lisbon), south).down).toBeLessThan(0)
    expect(turnBall(placeOnBall(lisbon), west).right).toBeGreaterThan(0)
  })

  test('a place on the far side is hidden, and comes back when the globe turns', function hidesFarSide() {
    const point = placeOnBall(tokyo)

    expect(isHidden(turnBall(point, losAngeles))).toBe(false)
    expect(isHidden(turnBall(point, lisbon))).toBe(true)
    expect(isHidden(turnBall(point, tokyo))).toBe(false)
  })
})

describe('the land', function landIsThere() {
  test('there is land in Portugal and none in the middle of the Pacific', function knowsLand() {
    function countDotsAround(place: typeof lisbon) {
      const nearDots = listLandDots().filter(function isNear(dot) {
        return turnBall(dot, place).near > Math.cos(Math.PI / 36)
      })

      return nearDots.length
    }

    expect(countDotsAround({ latitude: 40, longitude: -6 })).toBeGreaterThan(5)
    expect(countDotsAround({ latitude: 30, longitude: -140 })).toBe(0)
  })
})

describe('trips', function tripsArcOver() {
  test('a trip starts and ends on its places, and rises between them', function startsAndEnds() {
    const points = listArcPoints(lisbon, tokyo)
    const start = placeOnBall(lisbon)
    const end = placeOnBall(tokyo)

    expect(points[0]?.right).toBeCloseTo(start.right, 9)
    expect(points[0]?.near).toBeCloseTo(start.near, 9)
    expect(points.at(-1)?.right).toBeCloseTo(end.right, 9)
    expect(points.at(-1)?.near).toBeCloseTo(end.near, 9)
    expect(measureHeight(findArcPoint(lisbon, tokyo, 0.5))).toBeGreaterThan(1.1)
  })

  test('a long trip rises higher than a short one', function longTripsRise() {
    const long = findArcPoint(lisbon, tokyo, 0.5)
    const short = findArcPoint(fiji, samoa, 0.5)

    expect(measureHeight(long)).toBeGreaterThan(measureHeight(short))
  })

  test('from Tokyo to Los Angeles it goes over the Pacific, not over Europe', function takesShortWay() {
    const middle = findArcPoint(tokyo, losAngeles, 0.5)
    const pacific = placeOnBall({ latitude: 48, longitude: -170 })
    const height = measureHeight(middle)

    expect(middle.right / height).toBeCloseTo(pacific.right, 1)
    expect(middle.down / height).toBeCloseTo(pacific.down, 1)
    expect(middle.near / height).toBeCloseTo(pacific.near, 1)
  })

  test('a trip within one address, or to the exact other side of the world, still has a line', function survivesNoWay() {
    const opposite = { latitude: -38.72, longitude: 170.86 }
    const numbers = [
      ...listArcPoints(lisbon, lisbon),
      ...listArcPoints(lisbon, opposite),
    ].map(measureHeight)

    expect(numbers.every(Number.isFinite)).toBe(true)
    expect(measureHeight(findArcPoint(lisbon, opposite, 0.5))).toBeGreaterThan(
      1,
    )
  })
})

describe('turning', function turning() {
  test('to a place beyond the date line it takes the short way', function turnsShortWay() {
    const halfway = approachPlace(fiji, samoa, 0.5)

    expect(Math.abs(halfway.longitude)).toBeGreaterThan(171)
  })

  test('it never stands on its head, and goes around as often as you like', function staysUpright() {
    const tipped = pushTurn(lisbon, { east: 0, north: 400 })
    const turnedAround = pushTurn(lisbon, { east: 720, north: 0 })

    expect(tipped.latitude).toBeLessThan(90)
    expect(turnedAround.longitude).toBeCloseTo(lisbon.longitude, 6)
  })
})

describe('pressing', function pressing() {
  const places = [
    { id: 'lisbon', ...lisbon },
    { id: 'tokyo', ...tokyo },
  ]
  const middle = { right: 0, down: 0, reach: 0.15 }

  test('a press opens the place under the finger', function opensPlace() {
    expect(findPlaceAt(places, lisbon, middle)?.id).toBe('lisbon')
  })

  test('a place behind the globe can not be pressed through it', function staysBehind() {
    const behindTokyo = { latitude: -35.68, longitude: -40.31 }

    expect(findPlaceAt(places.slice(1), behindTokyo, middle)).toBeNull()
  })

  test('a press beside every place opens none', function opensNone() {
    expect(findPlaceAt(places, losAngeles, middle)).toBeNull()
  })
})
