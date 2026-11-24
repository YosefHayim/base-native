import { describe, expect, test } from 'vitest'

import { pickEntranceStart } from './entrance'

function staysPutForNone() {
  const start = pickEntranceStart('none')

  expect(start).toEqual({ opacity: 1, slide: 0 })
}

function fadesWithoutMoving() {
  const start = pickEntranceStart('fade')

  expect(start).toEqual({ opacity: 0, slide: 0 })
}

function risesEightPixels() {
  const start = pickEntranceStart('rise')

  expect(start).toEqual({ opacity: 0, slide: 8 })
}

describe('pickEntranceStart', function describePickEntranceStart() {
  test('stays put for none', staysPutForNone)
  test('fades without moving', fadesWithoutMoving)
  test('rises eight pixels', risesEightPixels)
})
