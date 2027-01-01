import { expect, test } from 'vitest'

import {
  measureMeters,
  measureStreetMeters,
  movePlace,
  nameDirection,
  readDirection,
  readWalkedMinutes,
  writeDistance,
  writePlace,
} from './geography'

const lisbon = { latitude: 38.714, longitude: -9.139 }
const paris = { latitude: 48.857, longitude: 2.352 }
const tokyo = { latitude: 35.681, longitude: 139.767 }
const auckland = { latitude: -36.848, longitude: 174.763 }
const papeete = { latitude: -17.535, longitude: -149.57 }

test('the distance to another city is right to one part in a hundred', () => {
  expect(measureMeters(lisbon, paris) / 1000).toBeCloseTo(1453, -1)
  expect(measureMeters(lisbon, lisbon)).toBe(0)
})

test('the shortest way goes over the date line', () => {
  const kilometers = measureMeters(auckland, papeete) / 1000

  expect(kilometers).toBeGreaterThan(4000)
  expect(kilometers).toBeLessThan(4200)
})

test('the direction is the one to set out on', () => {
  const north = movePlace(lisbon, { east: 0, north: 5000 })
  const west = movePlace(lisbon, { east: -5000, north: 0 })

  expect(readDirection(lisbon, north)).toBeCloseTo(0, 1)
  expect(readDirection(lisbon, west)).toBeCloseTo(270, 0)
  expect(nameDirection(readDirection(lisbon, paris))).toBe('north-east')
  // Over the Arctic, although Tokyo lies further south than Lisbon.
  expect(nameDirection(readDirection(lisbon, tokyo))).toBe('north-east')
  expect(nameDirection(359)).toBe('north')
})

test('a walk follows the streets, at 80 meters a minute', () => {
  const corner = movePlace(lisbon, { east: 300, north: -500 })

  expect(measureStreetMeters(lisbon, corner)).toBeCloseTo(800, 0)
  expect(readWalkedMinutes(measureStreetMeters(lisbon, corner))).toBe(10)
})

test('a distance is never written more exactly than the place is known', () => {
  expect(writeDistance(20)).toBe('100 m')
  expect(writeDistance(840)).toBe('800 m')
  expect(writeDistance(960)).toBe('1.0 km')
  expect(writeDistance(2360)).toBe('2.4 km')
  expect(writeDistance(11_146_400)).toBe('11,146 km')
})

test('a place is written with its sides, without a minus', () => {
  expect(writePlace(lisbon)).toBe('38.714° N, 9.139° W')
  expect(writePlace(auckland)).toBe('36.848° S, 174.763° E')
})
