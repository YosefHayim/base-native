import { beforeEach, expect, test, vi } from 'vitest'

import {
  showWordsInAddress,
  takeCampaignWords,
  writeSharedLink,
} from './page-address'

const BUTTON_PATH = '/components/button'

let historyEntries: string[] = []

// A browser that is open at one address, and remembers every step for "Back".
function openAt(address: string) {
  const location = new URL(address, 'https://touchmade.dev')

  historyEntries = [address]

  vi.stubGlobal('window', {
    location,
    history: {
      state: { id: 'router-entry' },
      replaceState(state: unknown, _title: string, nextAddress: string) {
        // The router finds its page by this id on the way back.
        expect(state).toEqual({ id: 'router-entry' })

        location.href = new URL(nextAddress, location).href
        historyEntries[historyEntries.length - 1] = nextAddress
      },
      pushState(_state: unknown, _title: string, nextAddress: string) {
        historyEntries.push(nextAddress)
      },
    },
  })
}

beforeEach(function openButtonPage() {
  openAt(BUTTON_PATH)
})

test('a choice changes the address without a new step for "Back"', function keepsBackShort() {
  for (const variant of ['outline', 'ghost', 'link']) {
    showWordsInAddress({
      path: BUTTON_PATH,
      chosenWords: [['variant', variant]],
      namesOfPage: ['variant'],
    })
  }

  expect(historyEntries).toEqual(['/components/button?variant=link'])
})

test('back at the first view, the address is plain again', function getsPlainAgain() {
  openAt('/components/button?device=tablet&variant=ghost')

  showWordsInAddress({
    path: BUTTON_PATH,
    chosenWords: [],
    namesOfPage: ['device', 'variant'],
  })

  expect(historyEntries).toEqual([BUTTON_PATH])
})

test('the open section and words of others stay in the address', function keepsOtherWords() {
  openAt('/components/button?ref=friend&variant=ghost#examples')

  showWordsInAddress({
    path: BUTTON_PATH,
    chosenWords: [['device', 'web']],
    namesOfPage: ['device', 'variant'],
  })

  expect(historyEntries).toEqual([
    '/components/button?ref=friend&device=web#examples',
  ])
})

test('a choice never lands in the address of the next page', function staysOnItsPage() {
  openAt('/components/card')

  showWordsInAddress({
    path: BUTTON_PATH,
    chosenWords: [['variant', 'ghost']],
    namesOfPage: ['variant'],
  })

  expect(historyEntries).toEqual(['/components/card'])
})

test('a copied link says that it was shared, and what was chosen', function marksSharedLink() {
  const link = writeSharedLink(BUTTON_PATH, [['device', 'tablet']])

  expect(link).toBe(
    'https://touchmade.dev/components/button?device=tablet&utm_source=share&utm_medium=copy-link',
  )
})

test('where a visitor came from is read once and leaves the address bar', function takesCampaign() {
  openAt(
    '/components/button?utm_source=share&device=web&utm_medium=copy-link#usage',
  )

  expect(takeCampaignWords()).toEqual([
    ['utm_source', 'share'],
    ['utm_medium', 'copy-link'],
  ])
  expect(historyEntries).toEqual(['/components/button?device=web#usage'])
  expect(takeCampaignWords()).toEqual([])
})
