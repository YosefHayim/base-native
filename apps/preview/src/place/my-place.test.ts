import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { MY_PLACE } from './device-memory'
import { myPlace } from './my-place'

const NOW = 1_800_000_000_000
const ONE_MINUTE = 60_000
const lisbon = { latitude: 38.71391, longitude: -9.13942, accuracy: 35 }

type TellPlace = (position: { coords: typeof lisbon }) => void
type TellProblem = (problem: { code: number }) => void

let sayYes: TellPlace = function sayNothing() {}
let sayProblem: TellProblem = function sayNothing() {}
let notes = new Map<string, string>()

// A browser that waits until the test answers its question.
function useBrowser() {
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('navigator', {
    geolocation: {
      getCurrentPosition(tellPlace: TellPlace, tellProblem: TellProblem) {
        sayYes = tellPlace
        sayProblem = tellProblem
      },
    },
  })
}

beforeEach(function startWithoutPlace() {
  vi.useFakeTimers({ now: NOW })
  notes = new Map()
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
})

afterEach(function removeBrowser() {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('after a yes the place is known and kept', async () => {
  useBrowser()

  const answer = myPlace.ask()

  sayYes({ coords: lisbon })

  expect((await answer)?.latitude).toBe(38.714)
  expect(notes.has(MY_PLACE)).toBe(true)

  myPlace.forget()
  expect(notes.size).toBe(0)
})

test('after a no there is no place, and nothing is kept', async () => {
  useBrowser()

  const answer = myPlace.ask()

  sayProblem({ code: 1 })

  expect(await answer).toBe(null)
  expect(notes.size).toBe(0)
})

test('the wait ends by itself, and a late yes still counts', async () => {
  useBrowser()

  const answer = myPlace.ask()

  vi.advanceTimersByTime(ONE_MINUTE)
  expect(await answer).toBe(null)

  sayYes({ coords: lisbon })
  expect(notes.get(MY_PLACE)).toContain('38.714')
})

test('a yes to a question from before forgetting is not kept', async () => {
  useBrowser()

  myPlace.ask()
  myPlace.forget()
  sayYes({ coords: lisbon })

  expect(notes.size).toBe(0)
})

test('a page without a safe connection never asks', async () => {
  useBrowser()
  vi.stubGlobal('isSecureContext', false)

  expect(await myPlace.ask()).toBe(null)
  expect(notes.size).toBe(0)
})
