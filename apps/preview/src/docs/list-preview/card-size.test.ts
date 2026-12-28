import { describe, expect, test } from 'vitest'

import { catalogueEntries, pickLiveEntries } from '../catalogue'
import { cataloguePlaygrounds } from '../catalogue-playgrounds'
import { fitCard, measureCardWidth } from './card-size'
import { standsInPhone } from './room-messages'

const listEnd = 264
const windowWidth = 1440

function measureEnd(cardWidth: number | null) {
  return listEnd + 12 + (cardWidth ?? 0)
}

describe('the preview card covers neither the list nor the example', () => {
  test('it is never wider than the room before the example', () => {
    const cardWidth = measureCardWidth({
      listEnd,
      windowWidth,
      exampleStart: 500,
    })

    expect(cardWidth).toBe(208)
    expect(measureEnd(cardWidth)).toBeLessThan(500)
  })

  test('it stays small where there is a lot of room', () => {
    const cardWidth = measureCardWidth({
      listEnd,
      windowWidth,
      exampleStart: null,
    })

    expect(cardWidth).toBe(340)
  })

  test('it stays away when the example leaves no room', () => {
    const cardWidth = measureCardWidth({
      listEnd,
      windowWidth,
      exampleStart: 420,
    })

    expect(cardWidth).toBeNull()
  })

  test('it stays away when the list fills the window', () => {
    const cardWidth = measureCardWidth({
      listEnd: 332,
      windowWidth: 480,
      exampleStart: null,
    })

    expect(cardWidth).toBeNull()
  })
})

describe('the preview card fits what it shows', () => {
  test('a phone and a tall component both fit into the room', () => {
    const room = { width: 216, height: 420 }
    const piece = {
      kind: 'piece-shown',
      askNumber: 1,
      width: 340,
      height: 2000,
    } as const

    for (const isInPhone of [true, false]) {
      const size = fitCard({ isInPhone, piece, room })

      expect(size.width).toBeLessThanOrEqual(room.width)
      expect(size.height).toBeLessThanOrEqual(room.height)
    }
  })

  test('every whole screen stands in a phone', () => {
    const screens = pickLiveEntries(catalogueEntries).filter(function isScreen({
      href,
    }) {
      return cataloguePlaygrounds[href]?.isScreen == true
    })

    const screensWithoutPhone = screens.filter(function hasNoPhone({ href }) {
      return standsInPhone(href.replace('/components/', '')) == false
    })

    expect(screens.length).toBeGreaterThan(30)
    expect(screensWithoutPhone).toEqual([])
  })
})
