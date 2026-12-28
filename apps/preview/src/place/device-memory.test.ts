import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { MY_PLACE, placeMemory } from './device-memory'
import { isRoughPlace, roundToStreetBlock } from './remembered-place'

const NOW = 1_800_000_000_000
const DAY = 86_400_000

function useStorage(notes: Map<string, string>) {
  vi.stubGlobal('localStorage', {
    getItem(name: string) {
      return notes.get(name) ?? null
    },
    setItem(name: string, note: string) {
      notes.set(name, note)
    },
    removeItem(name: string) {
      notes.delete(name)
    },
  })

  return notes
}

function keepPlaceAt(savedAt: number) {
  const coords = { latitude: 38.71391, longitude: -9.13942, accuracy: 35 }

  placeMemory.keep(roundToStreetBlock(coords, savedAt))
}

beforeEach(function stopTheClock() {
  vi.useFakeTimers({ now: NOW })
})

afterEach(function removeStorage() {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('only the street block, its exactness and the moment are kept', () => {
  const notes = useStorage(new Map())

  keepPlaceAt(NOW)

  expect(JSON.parse(notes.get(MY_PLACE) ?? '')).toEqual({
    latitude: 38.714,
    longitude: -9.139,
    withinMeters: 100,
    savedAt: NOW,
  })
})

test('a place is remembered for 30 days, and then deleted', () => {
  const notes = useStorage(new Map())

  keepPlaceAt(NOW - 29 * DAY)
  expect(placeMemory.read()?.latitude).toBe(38.714)

  keepPlaceAt(NOW - 30 * DAY)
  expect(placeMemory.read()).toBe(null)
  expect(notes.size).toBe(0)
})

test('forgetting deletes it at once', () => {
  const notes = useStorage(new Map())

  keepPlaceAt(NOW)
  placeMemory.forget()

  expect(notes.size).toBe(0)
})

test.each([
  'Lisbon',
  'null',
  '{"latitude":38.7}',
  `{"latitude":"38","longitude":-9,"withinMeters":100,"savedAt":${NOW}}`,
  `{"latitude":138,"longitude":-9,"withinMeters":100,"savedAt":${NOW}}`,
])('a broken note counts as no place: %s', (note) => {
  useStorage(new Map([[MY_PLACE, note]]))

  expect(placeMemory.read()).toBe(null)
})

test('a browser that blocks its storage only forgets', () => {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('localStorage', {
    getItem: refuse,
    setItem: refuse,
    removeItem: refuse,
  })

  keepPlaceAt(NOW)
  placeMemory.forget()

  expect(placeMemory.read()).toBe(null)
})

test('a place that is off by kilometers is called rough', () => {
  const town = { latitude: 38.7, longitude: -9.1, accuracy: 11_920 }
  const street = { latitude: 38.7, longitude: -9.1, accuracy: 140 }

  expect(roundToStreetBlock(town, NOW).withinMeters).toBe(12_000)
  expect(isRoughPlace(roundToStreetBlock(town, NOW))).toBe(true)
  expect(isRoughPlace(roundToStreetBlock(street, NOW))).toBe(false)
})

function refuse(): never {
  throw new Error('Blocked')
}
