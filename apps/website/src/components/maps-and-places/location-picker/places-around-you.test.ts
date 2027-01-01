import { expect, test } from 'vitest'
import { sortByDistance } from '@/components/maps-and-places/address-search/service'
import copy from '@/components/maps-and-places/address-search/words.json'
import {
  createWalk,
  startFromYou,
} from '@/components/maps-and-places/map-stops/around-you'
import stopsCopy from '@/components/maps-and-places/map-stops/words.json'
import { roundToStreetBlock } from '@/place/remembered-place'

const lisbon = roundToStreetBlock(
  { latitude: 38.714, longitude: -9.139, accuracy: 40 },
  0,
)
const denver = { latitude: 39.739, longitude: -104.99 }

test('the nearest address comes first, with its distance', () => {
  const [first, second] = sortByDistance(copy.addresses, denver)

  expect(first?.title).toBe('12 Carter Avenue')
  expect(first?.distance).toBe('3.9 km')
  expect(second?.title).not.toBe(first?.title)

  const [nearestToLisbon] = sortByDistance(copy.addresses, lisbon)

  expect(nearestToLisbon?.title).toBe('48 Linden Street')
})

test('a walk starts where somebody is, and every stop can be walked to', () => {
  const walk = createWalk(lisbon)
  const stops = startFromYou(stopsCopy.stops)
  const [start, ...others] = stops

  expect(start?.label).toBe(stopsCopy.youAreHere)

  for (const stop of others) {
    const minutes = walk.readMinutes(stops[0] ?? stop, stop)

    expect(minutes).toBeGreaterThan(1)
    expect(minutes).toBeLessThan(30)
  }
})

test('the length of a walk is the sum of its ways', () => {
  const walk = createWalk(lisbon)
  const [first, second, third] = stopsCopy.stops

  if (first == null || second == null || third == null) {
    throw new Error('The trip has too few stops')
  }

  const firstWay = walk.measureMeters([first, second])
  const secondWay = walk.measureMeters([second, third])

  expect(walk.measureMeters([first])).toBe(0)
  expect(walk.measureMeters([first, second, third])).toBeCloseTo(
    firstWay + secondWay,
    5,
  )
})
