import { beforeEach, expect, test, vi } from 'vitest'

beforeEach(function startAsNewVisitor() {
  const saved = new Map<string, string>()

  vi.stubGlobal('localStorage', {
    getItem(key: string) {
      return saved.get(key) ?? null
    },
    setItem(key: string, words: string) {
      saved.set(key, words)
    },
  })
})

// Every visit loads the page again.
async function visit() {
  vi.resetModules()

  return import('./phone-choice')
}

test('for a new visitor nothing is chosen yet', async function startsWithoutChoice() {
  const { readPhoneChoice } = await visit()

  expect(readPhoneChoice()).toBeNull()
})

test('the chosen phones are there again at the next visit', async function remembersChoice() {
  const firstVisit = await visit()

  firstVisit.savePhoneChoice('both')

  const secondVisit = await visit()

  expect(secondVisit.readPhoneChoice()).toBe('both')
})

test('a browser that blocks its storage counts as a new visitor', async function readsWithoutStorage() {
  vi.stubGlobal('localStorage', {
    getItem() {
      throw new Error('Blocked')
    },
  })

  const { readPhoneChoice } = await visit()

  expect(readPhoneChoice()).toBeNull()
})

test('the choice works in a browser that keeps nothing', async function worksWithoutStorage() {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('localStorage', {
    getItem() {
      return null
    },
    setItem() {
      throw new Error('This browser keeps nothing.')
    },
  })

  const { readPhoneChoice, savePhoneChoice } = await visit()

  savePhoneChoice('android')

  expect(readPhoneChoice()).toBe('android')
})
