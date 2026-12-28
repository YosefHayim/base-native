import { afterEach, expect, test, vi } from 'vitest'

import { offerMemory } from './device-memory'

function useStorage(notes: Map<string, string>) {
  vi.stubGlobal('window', {
    localStorage: {
      getItem(name: string) {
        return notes.get(name) ?? null
      },
      setItem(name: string, note: string) {
        notes.set(name, note)
      },
    },
  })
}

afterEach(function removeStorage() {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('the device remembers the closing and the email', () => {
  useStorage(new Map())

  offerMemory.keepClosing(1000)
  offerMemory.keepEmail('dana@northside.com')

  expect(offerMemory.read()).toEqual({
    closedAt: 1000,
    savedEmail: 'dana@northside.com',
  })
})

test('a note that is no time counts as never closed', () => {
  useStorage(new Map([['touchmade-offer-closed-at', 'yesterday']]))

  expect(offerMemory.read().closedAt).toBe(null)
})

test('a browser that blocks its storage only forgets', () => {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('window', {
    get localStorage() {
      throw new Error('Blocked')
    },
  })

  offerMemory.keepClosing(1000)

  expect(offerMemory.read()).toEqual({ closedAt: null, savedEmail: null })
})
