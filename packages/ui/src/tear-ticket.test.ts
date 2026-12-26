import { describe, expect, test } from 'vitest'

import {
  bendPoint,
  listHoles,
  listOutline,
  NOTCH_RADIUS,
  type PaperPlace,
  type PaperPoint,
  pickStampFontSize,
  placeOnScreen,
  readPull,
  readPullProgress,
  readTear,
  readTurnDegrees,
  turnPoint,
} from './tear-ticket-paper'

const paper = { width: 90, length: 120 }

function listTornEdge(keepsFibres: boolean): PaperPoint[] {
  const outline = listOutline({
    ...paper,
    corner: 16,
    tornTo: paper.length,
    keepsFibres,
  })
  const startNotch = outline.findIndex(function isAtNotch(point) {
    return point.across == NOTCH_RADIUS
  })

  return outline.slice(0, startNotch).filter(function isOnTheDots(point) {
    return point.along > NOTCH_RADIUS
  })
}

function keepsHolesBetweenTheNotches() {
  const holes = listHoles(paper.length)

  expect(holes.length).toBeGreaterThan(5)
  expect(Math.min(...holes)).toBeGreaterThan(NOTCH_RADIUS)
  expect(Math.max(...holes)).toBeLessThan(paper.length - NOTCH_RADIUS)
}

function givesATinyTicketAHole() {
  expect(listHoles(10)).toHaveLength(1)
}

function describeDots() {
  test('all holes lie between the two notches', keepsHolesBetweenTheNotches)
  test('even a tiny ticket has a hole', givesATinyTicketAHole)
}

describe('the dotted line', describeDots)

function readProgress(movedRight: number, isRightToLeft: boolean) {
  const pull = readPull({
    movedRight,
    movedDown: 0,
    isSideBySide: true,
    isRightToLeft,
  })

  return readPullProgress(pull)
}

function tearsOnlyWhenPulledAway() {
  expect(readProgress(50, false)).toBeGreaterThan(0.4)
  expect(readProgress(-50, false)).toBe(0)
}

function pullsTheOtherWayRightToLeft() {
  expect(readProgress(-50, true)).toBe(readProgress(50, false))
  expect(readProgress(50, true)).toBe(0)
}

function tearsAlongTheDots() {
  expect(readPullProgress({ across: 0, along: 50 })).toBeGreaterThan(0.4)
  expect(readPullProgress({ across: 0, along: -50 })).toBeGreaterThan(0.4)
}

function neverTearsMoreThanWhole() {
  expect(readProgress(900, false)).toBe(1)
}

function describePulling() {
  test('pushing the stub into the ticket does nothing', tearsOnlyWhenPulledAway)
  test('right to left it is pulled to the left', pullsTheOtherWayRightToLeft)
  test('pulling along the dots tears both ways', tearsAlongTheDots)
  test('a long pull is not more than torn off', neverTearsMoreThanWhole)
}

describe('pulling the stub', describePulling)

function stopsAtAHole() {
  const tear = readTear({ progress: 0.43, length: paper.length })

  expect(listHoles(paper.length)).toContain(tear.tornTo)
}

function freesTheWholeSide() {
  const tear = readTear({ progress: 1, length: paper.length })

  expect(tear.tornTo).toBe(paper.length)
}

function holdsTheRestAtTheDots() {
  const tear = readTear({ progress: 0.5, length: paper.length })
  const attached = { across: 0, along: 100 }

  expect(bendPoint(attached, tear)).toEqual(attached)
}

function opensWhereItIsTorn() {
  const tear = readTear({ progress: 0.5, length: paper.length })

  expect(bendPoint({ across: 0, along: 12 }, tear).across).toBeGreaterThan(3)
}

function matchesBothTornSides() {
  const holes = listHoles(paper.length)
  const stubEdge = listTornEdge(true)
  const mainEdge = listTornEdge(false)

  expect(stubEdge.length).toBeGreaterThan(100)

  for (const [place, stubPoint] of stubEdge.entries()) {
    const isBesideHole = holes.every(function isAway(hole) {
      return Math.abs(hole - stubPoint.along) > 2
    })

    if (isBesideHole) {
      expect(mainEdge[place]?.across).toBeCloseTo(-stubPoint.across)
    }
  }
}

function describeTear() {
  test('the tear stops at a hole', stopsAtAHole)
  test('a full pull frees the whole side', freesTheWholeSide)
  test('what is not torn stays at the dots', holdsTheRestAtTheDots)
  test('the torn part opens away from the ticket', opensWhereItIsTorn)
  test('the two torn edges fit each other', matchesBothTornSides)
}

describe('the tear', describeTear)

function listPlaces(): PaperPlace[] {
  const places: PaperPlace[] = []

  for (const isSideBySide of [true, false]) {
    for (const areDotsAtTheEnd of [true, false]) {
      for (const isTornFromTheEnd of [true, false]) {
        places.push({
          ...paper,
          isSideBySide,
          areDotsAtTheEnd,
          isTornFromTheEnd,
        })
      }
    }
  }

  return places
}

// The words turn with a plain rotation, the paper point by point.
function turnsWordsLikeThePaper() {
  const tear = { tornTo: 40, radians: 0.2 }
  const point = { across: 60, along: 90 }

  for (const place of listPlaces()) {
    const pivot = placeOnScreen({ across: 0, along: tear.tornTo }, place)
    const before = placeOnScreen(point, place)
    const after = placeOnScreen(turnPoint(point, tear), place)
    const radians = (readTurnDegrees(tear.radians, place) * Math.PI) / 180
    const x = before.x - pivot.x
    const y = before.y - pivot.y

    expect(after.x - pivot.x).toBeCloseTo(
      x * Math.cos(radians) - y * Math.sin(radians),
    )
    expect(after.y - pivot.y).toBeCloseTo(
      x * Math.sin(radians) + y * Math.cos(radians),
    )
  }
}

test('the words turn with the paper in every layout', turnsWordsLikeThePaper)

function fitsTheStampIntoItsRoom() {
  const wholeSize = pickStampFontSize('Used 20:14', 80)
  const longWordSize = pickStampFontSize('Collected', 80)

  expect(wholeSize).toBe(16)
  expect(longWordSize).toBeLessThan(12)
  expect(longWordSize).toBeGreaterThan(9)
}

test('a long word makes the stamp smaller', fitsTheStampIntoItsRoom)
