import { describe, expect, test } from 'vitest'

import { placeTourCard } from './feature-tour'

const phone = { width: 390, height: 800 }
const computer = { width: 1440, height: 900 }
const cardSize = { width: 320, height: 180 }

function standsUnderThePart() {
  const cardPlace = placeTourCard({
    target: { x: 600, y: 100, width: 200, height: 40 },
    cardSize,
    stage: computer,
  })

  expect(cardPlace).toEqual({ x: 540, y: 158 })
}

function goesAboveAPartNearTheBottom() {
  const cardPlace = placeTourCard({
    target: { x: 600, y: 800, width: 200, height: 40 },
    cardSize,
    stage: computer,
  })

  expect(cardPlace).toEqual({ x: 540, y: 602 })
}

function goesBesideATallPart() {
  const tallMenu = { y: 0, width: 240, height: 900 }

  const besideLeftMenu = placeTourCard({
    target: { ...tallMenu, x: 0 },
    cardSize,
    stage: computer,
  })
  const besideRightMenu = placeTourCard({
    target: { ...tallMenu, x: 1200 },
    cardSize,
    stage: computer,
  })

  expect(besideLeftMenu).toEqual({ x: 258, y: 360 })
  expect(besideRightMenu).toEqual({ x: 862, y: 360 })
}

function staysOnTheScreenAtEveryEdge() {
  const atStart = placeTourCard({
    target: { x: 0, y: 100, width: 40, height: 40 },
    cardSize,
    stage: phone,
  })
  const atEnd = placeTourCard({
    target: { x: 350, y: 100, width: 40, height: 40 },
    cardSize,
    stage: phone,
  })
  const overWholeScreen = placeTourCard({
    target: { x: 0, y: 0, width: 390, height: 800 },
    cardSize,
    stage: phone,
  })

  expect(atStart.x).toBe(16)
  expect(atEnd.x).toBe(54)
  expect(overWholeScreen).toEqual({ x: 35, y: 604 })
}

function staysOnTheScreenWhenThePartIsScrolledAway() {
  const cardPlace = placeTourCard({
    target: { x: 100, y: -500, width: 100, height: 40 },
    cardSize,
    stage: phone,
  })

  expect(cardPlace.y).toBe(16)
}

function standsInTheMiddleWithoutAPart() {
  const cardPlace = placeTourCard({ target: null, cardSize, stage: phone })

  expect(cardPlace).toEqual({ x: 35, y: 310 })
}

describe('place of the tour card', function describeCardPlace() {
  test('it stands under the part', standsUnderThePart)
  test('it goes above a part near the bottom', goesAboveAPartNearTheBottom)
  test('it goes beside a tall part', goesBesideATallPart)
  test('it stays on the screen at every edge', staysOnTheScreenAtEveryEdge)
  test(
    'it stays on the screen when the part is scrolled away',
    staysOnTheScreenWhenThePartIsScrolledAway,
  )
  test(
    'it stands in the middle when there is no part to show',
    standsInTheMiddleWithoutAPart,
  )
})
