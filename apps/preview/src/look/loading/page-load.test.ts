import { expect, test } from 'vitest'

import type { SignName } from '../list/signs'
import {
  followPageLoad,
  type LoadedPage,
  type PageLoad,
  type PageLoadNews,
  readTitledName,
  startPageLoad,
} from './page-load'

function EmptyPiece() {
  return null
}

function createPage(name: SignName, visit: number): LoadedPage {
  return { name, visit, Piece: EmptyPiece }
}

function tell(load: PageLoad, allNews: PageLoadNews[]) {
  let nextLoad = load

  for (const news of allNews) {
    nextLoad = followPageLoad(nextLoad, news)
  }

  return nextLoad
}

const standingButton = tell(startPageLoad('button'), [
  { kind: 'arrived', page: createPage('button', 1) },
  { kind: 'readable-time-over', visit: 1 },
  { kind: 'took-its-place', visit: 1 },
])

test('a fast page shows no wait at all', () => {
  const load = tell(standingButton, [
    { kind: 'asked', name: 'switch' },
    { kind: 'arrived', page: createPage('switch', 2) },
    { kind: 'quiet-time-over', visit: 2 },
    { kind: 'readable-time-over', visit: 2 },
  ])

  expect(load.moment).toBe('still')
  expect(load.shownPage?.name).toBe('switch')
})

test('the old component and its title stand there until the wait shows', () => {
  const load = tell(standingButton, [{ kind: 'asked', name: 'switch' }])

  expect(load.shownPage?.name).toBe('button')
  expect(readTitledName(load)).toBe('button')
})

test('a wait that can be seen never flashes', () => {
  const early = tell(standingButton, [
    { kind: 'asked', name: 'switch' },
    { kind: 'quiet-time-over', visit: 2 },
    { kind: 'arrived', page: createPage('switch', 2) },
  ])

  expect(early.moment).toBe('looking')

  const later = tell(early, [{ kind: 'readable-time-over', visit: 2 }])

  expect(later.moment).toBe('arriving')
  expect(later.shownPage?.name).toBe('switch')
})

test('only the last of three quick presses is shown', () => {
  const load = tell(standingButton, [
    { kind: 'asked', name: 'switch' },
    { kind: 'asked', name: 'dial' },
    { kind: 'asked', name: 'tabs' },
    { kind: 'arrived', page: createPage('switch', 2) },
    { kind: 'arrived', page: createPage('dial', 3) },
    { kind: 'failed', visit: 3 },
    { kind: 'arrived', page: createPage('tabs', 4) },
  ])

  expect(load.moment).toBe('still')
  expect(load.shownPage?.name).toBe('tabs')
})

test('a component that left never comes back for a moment', () => {
  const load = tell(standingButton, [
    { kind: 'asked', name: 'switch' },
    { kind: 'quiet-time-over', visit: 2 },
    { kind: 'asked', name: 'dial' },
  ])

  expect(load.moment).toBe('looking')
})

test('a lost page can be asked for again', () => {
  const lost = tell(standingButton, [
    { kind: 'asked', name: 'switch' },
    { kind: 'quiet-time-over', visit: 2 },
    { kind: 'failed', visit: 2 },
  ])

  expect(lost.moment).toBe('lost')

  const found = tell(lost, [
    { kind: 'asked', name: 'switch' },
    { kind: 'readable-time-over', visit: 3 },
    { kind: 'arrived', page: createPage('switch', 3) },
  ])

  expect(found.moment).toBe('arriving')
})
