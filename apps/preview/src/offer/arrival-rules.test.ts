import { describe, expect, test } from 'vitest'

import {
  addSecond,
  chooseOfferPlace,
  type OfferMemory,
  startVisit,
  type Visit,
} from './arrival-rules'

const NOW = Date.UTC(2026, 11, 28)
const ONE_DAY = 24 * 60 * 60 * 1000

const firstTimeHere: OfferMemory = { closedAt: null, savedEmail: null }

function stayOnPage(visit: Visit, pathname: string, seconds: number): Visit {
  const lastSecond = visit.secondsOnSite + seconds
  let laterVisit = visit

  while (laterVisit.secondsOnSite < lastSecond) {
    laterVisit = addSecond(laterVisit, pathname)
  }

  return laterVisit
}

function readFor(seconds: number) {
  return stayOnPage(startVisit('/button'), '/button', seconds)
}

function openSecondPage(secondsThere: number) {
  return stayOnPage(readFor(5), '/calendar', secondsThere)
}

function placeOn(visit: Visit, memory = firstTimeHere, isPageBusy = false) {
  return chooseOfferPlace({ memory, visit, now: NOW, isPageBusy })
}

describe('when the offer comes by itself', () => {
  test('waits 40 seconds on the first page', () => {
    expect(placeOn(readFor(39))).toBe('nowhere')
    expect(placeOn(readFor(40))).toBe('popup')
  })

  test('comes on the second page, after a look at that page', () => {
    expect(placeOn(openSecondPage(1))).toBe('nowhere')
    expect(placeOn(openSecondPage(3))).toBe('popup')
  })

  test('counts the time of all pages together', () => {
    expect(openSecondPage(3).secondsOnSite).toBe(8)
  })

  test('never comes over an open dialog, menu, search or theme scene', () => {
    expect(placeOn(readFor(400), firstTimeHere, true)).toBe('nowhere')
  })
})

describe('who has seen the offer', () => {
  test('only finds the tab for 60 days after closing it', () => {
    const closedLately = { closedAt: NOW - 59 * ONE_DAY, savedEmail: null }
    const closedLongAgo = { closedAt: NOW - 60 * ONE_DAY, savedEmail: null }

    expect(placeOn(readFor(400), closedLately)).toBe('tab')
    expect(placeOn(readFor(400), closedLongAgo)).toBe('popup')
  })

  test('is never asked again once on the list', () => {
    const onTheList = {
      closedAt: NOW - 900 * ONE_DAY,
      savedEmail: 'dana@northside.com',
    }

    expect(placeOn(readFor(400), onTheList)).toBe('tab')
  })
})

test('whoever just bought is not shown the offer', function leavesBuyersAlone() {
  const visit = {
    ...startVisit('/thank-you'),
    pagesOpened: 5,
    secondsOnPage: 60,
  }
  const memory = { closedAt: null, savedEmail: null }

  expect(chooseOfferPlace({ memory, visit, now: 0, isPageBusy: false })).toBe(
    'nowhere',
  )
})
