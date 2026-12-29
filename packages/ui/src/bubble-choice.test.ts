import { describe, expect, test } from 'vitest'

import {
  type BubbleDrawing,
  describeBubble,
  drawBubbles,
  mixBubbles,
} from './bubble-choice-places'

const LABEL_SIZE = 14
const SMALLEST_TOUCH_RADIUS = 22

const interests = [
  'Street food',
  'Sea',
  'Museums',
  'Long walks',
  'Live music',
  'Markets',
  'Wine',
  'Architecture',
  'Football',
  'Gardens',
  'Night life',
  'Photography',
  'Donaudampfschifffahrtsgesellschaft',
  'Yoga',
]

function listRadii(labels: readonly string[]) {
  return labels.map(function readRadius(label) {
    return describeBubble(label, LABEL_SIZE).radius
  })
}

function pickPlaces(pickedPlaces: readonly number[], count: number) {
  return Array.from({ length: count }, function isPicked(_, place) {
    return pickedPlaces.includes(place)
  })
}

function listOverlaps({ bubbles }: BubbleDrawing) {
  return bubbles.flatMap(function compareWithRest(bubble, place) {
    return bubbles.slice(place + 1).filter(function overlaps(other) {
      const distance = Math.hypot(other.x - bubble.x, other.y - bubble.y)

      return distance < bubble.radius + other.radius
    })
  })
}

function listOutside({ width, height, bubbles }: BubbleDrawing) {
  return bubbles.filter(function sticksOut({ x, y, radius }) {
    const isPastSides = x - radius < 0 || x + radius > width
    const isPastEnds = y - radius < 0 || y + radius > height

    return isPastSides || isPastEnds
  })
}

function describeBubbleChoice() {
  test.each([
    { width: 280, pickedPlaces: [] },
    { width: 120, pickedPlaces: [2, 12] },
    {
      width: 280,
      pickedPlaces: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    },
    { width: 350, pickedPlaces: [2, 7, 12] },
    { width: 900, pickedPlaces: [0, 13] },
  ])(
    'no bubble covers another or leaves the box ($width wide, $pickedPlaces picked)',
    function keepsApart({ width, pickedPlaces }) {
      const drawing = drawBubbles({
        width,
        restingRadii: listRadii(interests),
        isPicked: pickPlaces(pickedPlaces, interests.length),
        limit: null,
      })

      expect(listOverlaps(drawing)).toEqual([])
      expect(listOutside(drawing)).toEqual([])
    },
  )

  test('sixty picked bubbles on a small phone still have room for a finger', function staysTouchable() {
    const labels = Array.from({ length: 60 }, function nameChoice(_, place) {
      return `Choice ${place}`
    })
    const drawing = drawBubbles({
      width: 280,
      restingRadii: listRadii(labels),
      isPicked: labels.map(function pickAll() {
        return true
      }),
      limit: null,
    })
    const smallestRadius = Math.min(
      ...drawing.bubbles.map(function readRadius({ radius }) {
        return radius
      }),
    )

    expect(listOverlaps(drawing)).toEqual([])
    expect(smallestRadius).toBeGreaterThanOrEqual(SMALLEST_TOUCH_RADIUS)
  })

  test.each([
    { label: 'Donaudampfschifffahrt', lineCount: 1 },
    { label: 'Visit Donaudampfschifffahrtsgesellschaft', lineCount: 1 },
    { label: 'Street food', lineCount: 2 },
  ])(
    '$label takes $lineCount lines, so no word breaks in two',
    function keepsWordsWhole({ label, lineCount }) {
      expect(describeBubble(label, LABEL_SIZE).lineCount).toBe(lineCount)
    },
  )

  test('a picked bubble grows, and the box keeps its height', function growsInPlace() {
    const question = {
      width: 350,
      restingRadii: listRadii(interests),
      limit: 3,
    }
    const nonePicked = drawBubbles({
      ...question,
      isPicked: pickPlaces([], interests.length),
    })
    const onePicked = drawBubbles({
      ...question,
      isPicked: pickPlaces([4], interests.length),
    })

    expect(onePicked.height).toBe(nonePicked.height)
    expect(onePicked.bubbles[4]?.radius).toBeGreaterThan(
      nonePicked.bubbles[4]?.radius ?? 0,
    )
  })

  test('bubbles push each other on the way too, instead of passing through', function keepsApartOnTheWay() {
    const question = {
      width: 300,
      restingRadii: listRadii(interests),
      limit: null,
    }
    const from = drawBubbles({
      ...question,
      isPicked: pickPlaces([0, 5, 9], interests.length),
    })
    const to = drawBubbles({
      ...question,
      isPicked: pickPlaces([1, 4, 12], interests.length),
    })

    for (const share of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const halfway = mixBubbles({ from, to, share })

      expect(listOverlaps(halfway)).toEqual([])
      expect(listOutside(halfway)).toEqual([])
    }
  })

  test('no choices and one choice draw without an error', function drawsFew() {
    const empty = drawBubbles({
      width: 300,
      restingRadii: [],
      isPicked: [],
      limit: null,
    })
    const single = drawBubbles({
      width: 300,
      restingRadii: [40],
      isPicked: [true],
      limit: 1,
    })

    expect(empty.bubbles).toEqual([])
    expect(listOutside(single)).toEqual([])
  })
}

describe('bubble choice', describeBubbleChoice)
