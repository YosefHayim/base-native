import { describe, expect, test } from 'vitest'

import {
  createRestingMark,
  isMarkStill,
  isTouchedByMark,
  type MarkPose,
  moveMark,
  readMarkBox,
  readTripStart,
  type StopFrame,
} from './travelling-mark-places'

const first = { left: 0, top: 0, width: 36, height: 36 }
const besideFirst = { left: 180, top: 0, width: 36, height: 36 }
const twoRowsLower = { left: 72, top: 76, width: 36, height: 36 }
const dots = { left: 90, top: 0, width: 36, height: 36 }

interface Journey {
  from: StopFrame
  goal: StopFrame
  hopHeight?: number
}

function film({ from, goal, hopHeight = 0 }: Journey) {
  const poses: MarkPose[] = []
  let pose = createRestingMark(from)

  while (poses.length < 90) {
    pose = moveMark({
      pose,
      goal,
      strength: 'calm',
      seconds: 1 / 60,
      hopHeight,
    })
    poses.push(pose)
  }

  return poses
}

function readBoxes(poses: readonly MarkPose[]) {
  return poses.map(function readBox(pose) {
    return readMarkBox({ pose, strength: 'calm' })
  })
}

describe('a mark on its way', function describeWay() {
  test('to another row it goes across and down at the same time', function goesDiagonally() {
    const boxes = readBoxes(film({ from: first, goal: twoRowsLower }))
    const middle = boxes.find(function isHalfwayDown(box) {
      return box.top > 30
    })

    expect(middle?.left).toBeGreaterThan(20)
    expect(middle?.left).toBeLessThan(72)
    expect(boxes.at(-1)?.left).toBeCloseTo(72, 1)
    expect(boxes.at(-1)?.top).toBeCloseTo(76, 1)
  })

  test('a wide one never gets much narrower on its way down', function staysWide() {
    const page = { left: 8, top: 0, width: 240, height: 36 }
    const boxes = readBoxes(film({ from: page, goal: { ...page, top: 200 } }))

    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(232)
    }
  })

  test('side by side it jumps over the words, and lands at the height it left', function jumps() {
    const boxes = readBoxes(
      film({ from: first, goal: besideFirst, hopHeight: 16 }),
    )
    const highest = boxes.reduce(function readHigher(top, box) {
      return Math.min(top, box.top)
    }, 0)

    expect(highest).toBeLessThan(-10)
    expect(boxes.at(-1)?.top).toBeCloseTo(0, 1)
  })

  test('below each other it does not jump', function goesStraight() {
    const goal = { ...first, top: 200 }
    const boxes = readBoxes(film({ from: first, goal, hopHeight: 16 }))

    for (const box of boxes) {
      expect(box.top).toBeGreaterThanOrEqual(-3)
    }
  })

  test('after thousands of quick changes it still rests exactly on a stop', function rests() {
    let pose = createRestingMark(first)

    for (const press of Array.from({ length: 5000 }).keys()) {
      let goal: StopFrame = twoRowsLower

      if (press % 2 == 0) {
        goal = besideFirst
      }

      pose = moveMark({
        pose,
        goal,
        strength: 'calm',
        seconds: 1 / 60,
        hopHeight: 0,
      })
    }

    let pictures = 0

    while (isMarkStill(pose, first) == false && pictures < 120) {
      pose = moveMark({
        pose,
        goal: first,
        strength: 'calm',
        seconds: 1 / 60,
        hopHeight: 0,
      })
      pictures += 1
    }

    expect(isMarkStill(pose, first)).toBe(true)
  })
})

describe('where a mark starts', function describeStart() {
  test('it comes from the stop before', function comesFromLast() {
    const start = readTripStart({ from: first, to: besideFirst, barriers: [] })

    expect(start).toBe(first)
  })

  test('it never flies over "…", it opens at its own place', function opensBehindDots() {
    const start = readTripStart({
      from: first,
      to: besideFirst,
      barriers: [dots],
    })

    expect(start.left).toBeGreaterThan(besideFirst.left)
    expect(start.width).toBeLessThan(besideFirst.width)
  })

  test('"…" in another place does not stop it', function ignoresOtherDots() {
    const behind = { ...dots, left: 260 }
    const rowBelow = { ...dots, top: 80 }
    const start = readTripStart({
      from: first,
      to: besideFirst,
      barriers: [behind, rowBelow],
    })

    expect(start).toBe(first)
  })

  test('without a stop before, it opens at its own place', function opens() {
    const start = readTripStart({ from: null, to: first, barriers: [] })

    expect(start.left + start.width / 2).toBe(18)
    expect(start.width).toBeLessThan(first.width)
  })
})

describe('words under a mark', function describeWords() {
  test('they show on it as soon as it touches their stop, and no sooner', function showsOnMark() {
    expect(isTouchedByMark(first, { ...first, left: 35 })).toBe(true)
    expect(isTouchedByMark(first, { ...first, left: -35 })).toBe(true)
    expect(isTouchedByMark(first, { ...first, top: 35 })).toBe(true)
    expect(isTouchedByMark(first, { ...first, top: -35 })).toBe(true)
    expect(isTouchedByMark(first, { ...first, left: 36 })).toBe(false)
    expect(isTouchedByMark(first, { ...first, left: -36 })).toBe(false)
    expect(isTouchedByMark(first, { ...first, top: 36 })).toBe(false)
    expect(isTouchedByMark(first, { ...first, top: -36 })).toBe(false)
  })
})
