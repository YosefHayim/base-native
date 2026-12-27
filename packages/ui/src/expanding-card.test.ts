import { describe, expect, test } from 'vitest'

import {
  type CardParts,
  describeTravel,
  pickOpenCard,
  pickWordGrowth,
  shouldCloseAfterPull,
} from './expanding-card-travel'

const phone = { width: 390, height: 844 }
const desktop = { width: 1440, height: 900 }

const columnCard: CardParts = {
  card: { x: 20, y: 300, width: 350, height: 300 },
  picture: { x: 0, y: 0, width: 350, height: 230 },
  title: { x: 16, y: 246, width: 150, height: 24 },
  description: { x: 16, y: 273, width: 120, height: 20 },
}

const rowCard: CardParts = {
  card: { x: 20, y: 300, width: 350, height: 104 },
  picture: { x: 0, y: 0, width: 104, height: 104 },
  title: { x: 120, y: 30, width: 100, height: 24 },
  description: { x: 120, y: 56, width: 90, height: 20 },
}

function travelOnPhone(parts: CardParts, isRightToLeft: boolean) {
  return describeTravel({ parts, stage: phone, padding: 24, isRightToLeft })
}

describe('the open page', () => {
  test('fills a phone from edge to edge', () => {
    expect(pickOpenCard(phone)).toEqual({ x: 0, y: 0, width: 390, height: 844 })
    expect(travelOnPhone(columnCard, false).fillsScreen).toBe(true)
  })

  test('stands in the middle of a wide window', () => {
    const page = pickOpenCard(desktop)

    expect(page.width).toBeLessThan(desktop.width)
    expect(page.x * 2 + page.width).toBe(desktop.width)
    expect(page.y * 2 + page.height).toBe(desktop.height)
  })

  test('leaves half of a low window for the words', () => {
    const lying = describeTravel({
      parts: columnCard,
      stage: { width: 740, height: 360 },
      padding: 24,
      isRightToLeft: false,
    })

    expect(lying.picture.to.height).toBe(180)
  })
})

describe('the words on their way', () => {
  test('start exactly where they stand on the card', () => {
    const { title, description } = travelOnPhone(columnCard, false)

    expect(title.from).toEqual(columnCard.title)
    expect(description.from).toEqual(columnCard.description)
  })

  test('never grow wider than the page', () => {
    const longLine = pickWordGrowth({
      closedWidth: 300,
      room: 342,
      mostGrowth: 1.6,
    })

    expect(longLine * 300).toBeCloseTo(342)
  })

  test('stop growing at their largest size when there is more room', () => {
    const shortLine = pickWordGrowth({
      closedWidth: 100,
      room: 342,
      mostGrowth: 1.6,
    })

    expect(shortLine).toBe(1.6)
  })

  test('keep their size when the card has no size yet', () => {
    expect(pickWordGrowth({ closedWidth: 0, room: 342, mostGrowth: 2 })).toBe(1)
  })

  test('end at the right edge in a right-to-left app', () => {
    const { title } = travelOnPhone(columnCard, true)

    expect(title.to.x + title.to.width).toBe(phone.width - 24)
  })

  test('stand under each other with the body below them', () => {
    const { picture, title, description, bodyTop } = travelOnPhone(
      columnCard,
      false,
    )

    expect(title.to.y).toBeGreaterThan(picture.to.height)
    expect(description.to.y).toBeGreaterThan(title.to.y + title.to.height)
    expect(bodyTop).toBeGreaterThan(description.to.y + description.to.height)
  })

  test('step aside only when they have to cross the picture', () => {
    expect(travelOnPhone(columnCard, false).title.passesPicture).toBe(false)
    expect(travelOnPhone(rowCard, false).title.passesPicture).toBe(true)
  })
})

describe('letting go of a pulled page', () => {
  test('closes it after a long pull', () => {
    expect(shouldCloseAfterPull({ distance: 140, speed: 0 })).toBe(true)
  })

  test('closes it after a short quick flick down', () => {
    expect(shouldCloseAfterPull({ distance: 30, speed: 0.9 })).toBe(true)
  })

  test('keeps it open after a short slow pull', () => {
    expect(shouldCloseAfterPull({ distance: 60, speed: 0.1 })).toBe(false)
  })

  test('keeps it open when it is thrown back up', () => {
    expect(shouldCloseAfterPull({ distance: 200, speed: -0.9 })).toBe(false)
  })
})
