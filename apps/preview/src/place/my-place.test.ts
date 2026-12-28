import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { MY_PLACE } from './device-memory'

const NOW = 1_800_000_000_000
const ONE_SECOND = 1000
const lisbon = { latitude: 38.71391, longitude: -9.13942, accuracy: 35 }

type TellPlace = (position: { coords: typeof lisbon }) => void
type TellProblem = (problem: { code: number }) => void

let sayYes: TellPlace = function sayNothing() {}
let sayProblem: TellProblem = function sayNothing() {}
let notes = new Map<string, string>()

// Every window loads the website for itself, and all of them share one storage.
async function openWindow() {
  vi.resetModules()

  const { myPlace } = await import('./my-place')

  return myPlace
}

// A component that shows the place, until it leaves the screen.
function showComponent(myPlace: Awaited<ReturnType<typeof openWindow>>) {
  return myPlace.follow(function drawAgain() {})
}

function blockStorage() {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('localStorage', {
    getItem: refuse,
    setItem: refuse,
    removeItem: refuse,
  })
}

function refuse(): never {
  throw new Error('Blocked')
}

// A browser that waits until the test answers its question.
beforeEach(function openBrowser() {
  vi.useFakeTimers({ now: NOW })
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('navigator', {
    geolocation: {
      getCurrentPosition(tellPlace: TellPlace, tellProblem: TellProblem) {
        sayYes = tellPlace
        sayProblem = tellProblem
      },
    },
  })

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

afterEach(function closeBrowser() {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('after a yes the place is known and kept', async () => {
  const myPlace = await openWindow()
  const answer = myPlace.ask()

  sayYes({ coords: lisbon })

  expect((await answer)?.latitude).toBe(38.714)
  expect(notes.has(MY_PLACE)).toBe(true)

  myPlace.forget()
  expect(notes.has(MY_PLACE)).toBe(false)
})

test('after a no there is no place, and nothing is kept', async () => {
  const myPlace = await openWindow()
  const answer = myPlace.ask()

  sayProblem({ code: 1 })

  expect(await answer).toBe(null)
  expect(notes.size).toBe(0)
})

test('the wait ends after 20 seconds, and a late yes still counts', async () => {
  const myPlace = await openWindow()

  showComponent(myPlace)

  const answer = myPlace.ask()

  vi.advanceTimersByTime(20 * ONE_SECOND - 1)
  expect(myPlace.read().search).toBe('asking')

  vi.advanceTimersByTime(1)
  expect(myPlace.read().search).toBe('no-answer')
  expect(await answer).toBe(null)

  sayYes({ coords: lisbon })
  expect(myPlace.read().place?.latitude).toBe(38.714)
  expect(notes.get(MY_PLACE)).toContain('38.714')
})

test('a yes to a question from before forgetting is not kept', async () => {
  const myPlace = await openWindow()

  myPlace.ask()
  myPlace.forget()
  sayYes({ coords: lisbon })

  expect(notes.has(MY_PLACE)).toBe(false)
})

test('a yes in one window is not kept after forgetting in another', async () => {
  const firstWindow = await openWindow()
  const otherWindow = await openWindow()

  showComponent(firstWindow)

  const answer = firstWindow.ask()

  vi.advanceTimersByTime(ONE_SECOND)
  otherWindow.forget()
  sayYes({ coords: lisbon })

  expect(await answer).toBe(null)
  expect(notes.has(MY_PLACE)).toBe(false)
  expect(firstWindow.read()).toEqual({ search: 'not-asked', place: null })
})

test('after forgetting, a new question is answered again', async () => {
  const firstWindow = await openWindow()
  const otherWindow = await openWindow()

  otherWindow.forget()
  vi.advanceTimersByTime(ONE_SECOND)

  const answer = firstWindow.ask()

  sayYes({ coords: lisbon })

  expect((await answer)?.latitude).toBe(38.714)
})

test('a place forgotten elsewhere is gone when a component comes back', async () => {
  const firstWindow = await openWindow()
  const otherWindow = await openWindow()
  const leave = showComponent(firstWindow)

  firstWindow.ask()
  sayYes({ coords: lisbon })
  expect(firstWindow.read().place?.latitude).toBe(38.714)

  leave()
  otherWindow.forget()

  expect(firstWindow.read().place).toBe(null)
})

test('a place found after a component left is gone too, once forgotten elsewhere', async () => {
  const firstWindow = await openWindow()
  const otherWindow = await openWindow()
  const leave = showComponent(firstWindow)

  firstWindow.ask()
  leave()
  sayYes({ coords: lisbon })
  otherWindow.forget()

  expect(firstWindow.read().place).toBe(null)
})

test('with blocked storage the place is known until the page is closed', async () => {
  blockStorage()

  const myPlace = await openWindow()
  const leave = showComponent(myPlace)

  myPlace.ask()
  sayYes({ coords: lisbon })
  leave()
  showComponent(myPlace)
  expect(myPlace.read().place?.latitude).toBe(38.714)

  const nextVisit = await openWindow()

  expect(nextVisit.read().place).toBe(null)
})

test('with blocked storage forgetting works too', async () => {
  blockStorage()

  const myPlace = await openWindow()

  showComponent(myPlace)
  myPlace.ask()
  sayYes({ coords: lisbon })
  myPlace.ask()
  vi.advanceTimersByTime(ONE_SECOND)
  myPlace.forget()
  sayYes({ coords: lisbon })

  expect(myPlace.read().place).toBe(null)
})

test('a page without a safe connection never asks', async () => {
  vi.stubGlobal('isSecureContext', false)

  const myPlace = await openWindow()

  expect(await myPlace.ask()).toBe(null)
  expect(notes.size).toBe(0)
})
