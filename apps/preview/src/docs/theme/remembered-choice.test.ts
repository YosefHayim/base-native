import { beforeEach, expect, test, vi } from 'vitest'

const DRINK_KEY = 'favorite-drink'

let saved = new Map<string, string>()

beforeEach(function startAsNewVisitor() {
  saved = new Map()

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

  const { createRememberedChoice } = await import('./remembered-choice')

  return createRememberedChoice({ key: DRINK_KEY, choices: ['tea', 'coffee'] })
}

test('for a new visitor nothing is chosen yet', async function startsWithoutChoice() {
  const drink = await visit()

  expect(drink.readChoice()).toBeNull()
})

test('the last choice is there again at the next visit', async function remembersChoice() {
  const firstVisit = await visit()

  firstVisit.saveChoice('tea')
  firstVisit.saveChoice('coffee')

  const secondVisit = await visit()

  expect(secondVisit.readChoice()).toBe('coffee')
})

test('an unknown or old saved word counts as no choice', async function ignoresOldWords() {
  saved.set(DRINK_KEY, 'lemonade')

  const drink = await visit()

  expect(drink.readChoice()).toBeNull()
})

test('the choice lasts for the visit in a browser that keeps nothing', async function worksWithoutStorage() {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('localStorage', {
    getItem() {
      throw new Error('This browser shows nothing.')
    },
    setItem() {
      throw new Error('This browser keeps nothing.')
    },
  })

  const drink = await visit()

  expect(drink.readChoice()).toBeNull()

  drink.saveChoice('coffee')

  expect(drink.readChoice()).toBe('coffee')
})
