import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const ONE_DAY = 24 * 60 * 60 * 1000
const FIRST_DAY = Date.UTC(2026, 11, 29)
const MADE_UP_PAGE = 'https://github.com/sponsors/made-up-for-this-test'

const notes = new Map<string, string>()

const openStorage = {
  getItem(name: string) {
    return notes.get(name) ?? null
  },

  setItem(name: string, note: string) {
    notes.set(name, note)
  },
}

function refuse(): never {
  throw new Error('This browser blocks its storage.')
}

// A page that is opened again starts a new visit.
async function startVisit({ day = 0, supportPage = MADE_UP_PAGE } = {}) {
  vi.resetModules()
  vi.setSystemTime(FIRST_DAY + day * ONE_DAY)
  vi.stubGlobal('document', {
    querySelector() {
      return { content: supportPage }
    },
  })

  const { takeSupportMoment } = await import('./support-moment')
  const { takeInvitation } = await import('./visit-invitation')

  return { takeSupportMoment, takeInvitation }
}

beforeEach(() => {
  notes.clear()
  vi.useFakeTimers()
  vi.stubGlobal('window', { localStorage: openStorage })
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('asking one visitor for support', () => {
  test('the cookie banner and the corner never both ask', async () => {
    const visit = await startVisit()

    expect(visit.takeSupportMoment()).toBe(true)
    expect(visit.takeSupportMoment()).toBe(false)
  })

  test('nobody is asked again on day 89, and somebody can be on day 90', async () => {
    const firstVisit = await startVisit()

    firstVisit.takeSupportMoment()

    const visitOnDay89 = await startVisit({ day: 89 })

    expect(visitOnDay89.takeSupportMoment()).toBe(false)

    const visitOnDay90 = await startVisit({ day: 90 })

    expect(visitOnDay90.takeSupportMoment()).toBe(true)
  })

  test('nobody is asked in a visit that had the ticket', async () => {
    const visit = await startVisit()

    visit.takeInvitation('ticket')

    expect(visit.takeSupportMoment()).toBe(false)
  })

  test('the ticket of today is no reason to be left out of the next visit', async () => {
    const visit = await startVisit()

    visit.takeInvitation('ticket')
    visit.takeSupportMoment()

    const nextVisit = await startVisit({ day: 1 })

    expect(nextVisit.takeSupportMoment()).toBe(true)
  })

  test('without an address nobody is asked', async () => {
    const visit = await startVisit({ supportPage: '' })

    expect(visit.takeSupportMoment()).toBe(false)
    expect(notes.size).toBe(0)
  })

  test('a browser that keeps no notes is never asked', async () => {
    vi.stubGlobal('window', {
      localStorage: { getItem: refuse, setItem: refuse },
    })

    const visit = await startVisit()

    expect(visit.takeSupportMoment()).toBe(false)
  })

  test('a browser with a full storage is never asked', async () => {
    vi.stubGlobal('window', {
      localStorage: { ...openStorage, setItem: refuse },
    })

    const visit = await startVisit()

    expect(visit.takeSupportMoment()).toBe(false)
  })
})
