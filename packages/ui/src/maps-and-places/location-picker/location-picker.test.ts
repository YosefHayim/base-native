import { describe, expect, it } from 'vitest'

import {
  formatPoint,
  isSamePlace,
  measureMetersBetween,
  movePoint,
} from './location-picker-points'

const lisbon = { latitude: 38.7123, longitude: -9.1452 }

describe('moving the map with the keys', () => {
  it('moves as many meters as asked, in every direction', () => {
    const east = movePoint(lisbon, { east: 20, north: 0 })
    const south = movePoint(lisbon, { east: 0, north: -20 })

    expect(measureMetersBetween(lisbon, east)).toBeCloseTo(20, 2)
    expect(measureMetersBetween(lisbon, south)).toBeCloseTo(20, 2)
    expect(east.longitude).toBeGreaterThan(lisbon.longitude)
    expect(south.latitude).toBeLessThan(lisbon.latitude)
  })

  it('needs twice the degrees for the same step east at 60 degrees north', () => {
    const equator = movePoint(
      { latitude: 0, longitude: 0 },
      { east: 100, north: 0 },
    )
    const helsinki = movePoint(
      { latitude: 60, longitude: 0 },
      { east: 100, north: 0 },
    )

    expect(helsinki.longitude).toBeCloseTo(equator.longitude * 2, 8)
  })

  it('goes on in the west after the end of the map in the east', () => {
    const fiji = { latitude: -17, longitude: 179.9999 }

    expect(movePoint(fiji, { east: 100, north: 0 }).longitude).toBeLessThan(0)
  })

  it('stops before the pole', () => {
    const north = { latitude: 84.9999, longitude: 10 }

    expect(movePoint(north, { east: 0, north: 5000 }).latitude).toBe(85)
  })
})

describe('asking for the address again', () => {
  it('is not needed after a move of a step', () => {
    const near = movePoint(lisbon, { east: 1, north: 1 })

    expect(isSamePlace(lisbon, near)).toBe(true)
  })

  it('is needed for the next house and for the first place', () => {
    const nextHouse = movePoint(lisbon, { east: 6, north: 0 })

    expect(isSamePlace(lisbon, nextHouse)).toBe(false)
    expect(isSamePlace(null, lisbon)).toBe(false)
  })
})

describe('a place without an address', () => {
  it('is named by its numbers', () => {
    expect(formatPoint(lisbon)).toBe('38.71230, -9.14520')
  })
})
