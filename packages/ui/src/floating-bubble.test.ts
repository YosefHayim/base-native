import { describe, expect, test } from 'vitest'

import {
  createRestingBubble,
  isBubbleStill,
  isNearTarget,
  isThrownAt,
  keepOverKeyboard,
  moveBubble,
  movePlaceWithKey,
  pickSettledPlace,
  readBubbleRoom,
  readFingerSpeed,
  readRestingCorner,
  readStretch,
} from './floating-bubble-rules'

const phone = { width: 390, height: 800 }
const bars = { top: 50, bottom: 80 }
const standing = { x: 0, y: 0 }

const room = readBubbleRoom({
  layer: phone,
  bubbleSide: 56,
  insets: bars,
  keyboardTop: null,
})

describe('where the bubble may stand', function describeRoom() {
  test('it never lies over the bars at the top and the bottom', function staysClear() {
    expect(room).toEqual({ left: 10, right: 324, top: 60, bottom: 654 })
  })

  test('the keyboard lifts it, and its place stays for later', function liftsIt() {
    const place = { side: 'end', height: 1 } as const
    const roomNow = readBubbleRoom({
      layer: phone,
      bubbleSide: 56,
      insets: bars,
      keyboardTop: 480,
    })
    const corner = readRestingCorner({ place, room, isRightToLeft: false })

    expect(corner).toEqual({ x: 324, y: 654 })
    expect(keepOverKeyboard(corner, roomNow)).toEqual({ x: 324, y: 414 })
  })

  test('a bubble above the keyboard does not move', function staysPut() {
    const roomNow = { ...room, bottom: 414 }

    expect(keepOverKeyboard({ x: 10, y: 200 }, roomNow).y).toBe(200)
  })

  test('in a place that is too low it stays at the top', function staysInside() {
    const tiny = readBubbleRoom({
      layer: { width: 40, height: 40 },
      bubbleSide: 56,
      insets: {},
      keyboardTop: null,
    })

    expect(tiny).toEqual({ left: 10, right: 10, top: 10, bottom: 10 })
  })

  test('the start is at the right where reading starts at the right', function mirrors() {
    const place = { side: 'start', height: 0 } as const

    expect(readRestingCorner({ place, room, isRightToLeft: true }).x).toBe(324)
    expect(readRestingCorner({ place, room, isRightToLeft: false }).x).toBe(10)
  })
})

describe('letting go', function describeLettingGo() {
  test('it settles at the nearest side, at the height where it is', function settles() {
    const place = pickSettledPlace({
      corner: { x: 90, y: 357 },
      speed: standing,
      room,
      isRightToLeft: false,
    })

    expect(place).toEqual({ side: 'start', height: 0.5 })
  })

  test('a flick sends it across the screen', function fliesAcross() {
    const place = pickSettledPlace({
      corner: { x: 90, y: 357 },
      speed: { x: 1200, y: 0 },
      room,
      isRightToLeft: false,
    })

    expect(place.side).toBe('end')
  })

  test('a throw upward never leaves the free height', function staysBelowTheBar() {
    const place = pickSettledPlace({
      corner: { x: 90, y: 100 },
      speed: { x: 0, y: -4000 },
      room,
      isRightToLeft: false,
    })

    expect(place.height).toBe(0)
  })
})

describe('taking it away', function describeTarget() {
  const target = { x: 167, y: 640 }

  test('it counts as on the target a little before it is there', function hasReach() {
    expect(isNearTarget({ x: 167, y: 580 }, target)).toBe(true)
    expect(isNearTarget({ x: 167, y: 540 }, target)).toBe(false)
  })

  test('a quick throw toward the target reaches it from far away', function reaches() {
    const corner = { x: 300, y: 200 }

    expect(isThrownAt({ corner, speed: { x: -450, y: 1500 }, target })).toBe(
      true,
    )
  })

  test('a throw past it, away from it or a slow one does not', function misses() {
    const corner = { x: 300, y: 200 }

    expect(isThrownAt({ corner, speed: { x: 0, y: 1500 }, target })).toBe(false)
    expect(isThrownAt({ corner, speed: { x: 450, y: -1500 }, target })).toBe(
      false,
    )
    expect(isThrownAt({ corner, speed: { x: -45, y: 150 }, target })).toBe(
      false,
    )
  })

  test('one late picture is not a throw', function smoothsSpeed() {
    const speed = readFingerSpeed({
      speed: standing,
      moved: { x: 0, y: 12 },
      seconds: 0.004,
    })

    expect(speed.y).toBeCloseTo(300)
  })
})

describe('with the arrow keys', function describeKeys() {
  const place = { side: 'end', height: 0.5 } as const

  test('sideways goes to that side of the screen in both directions', function goesSideways() {
    const mirrored = { place, isRightToLeft: true }
    const usual = { place, isRightToLeft: false }

    expect(movePlaceWithKey(usual, 'ArrowLeft').side).toBe('start')
    expect(movePlaceWithKey(mirrored, 'ArrowLeft').side).toBe('end')
    expect(movePlaceWithKey(mirrored, 'ArrowRight').side).toBe('start')
  })

  test('up and down go in steps and stop at the ends', function goesInSteps() {
    const highest = { side: 'end', height: 0 } as const

    expect(
      movePlaceWithKey({ place, isRightToLeft: false }, 'ArrowDown').height,
    ).toBe(0.625)
    expect(
      movePlaceWithKey({ place: highest, isRightToLeft: false }, 'ArrowUp')
        .height,
    ).toBe(0)
  })
})

describe('the movement', function describeMovement() {
  function flyHome(isLiquid: boolean) {
    const goal = { x: 324, y: 300, scale: 1 }
    let pose = createRestingBubble({ x: 10, y: 300, scale: 1 })
    let farthest = 0
    let longest = 1
    let pictures = 0

    while (isBubbleStill(pose, goal) == false && pictures < 240) {
      pose = moveBubble({
        pose,
        goal,
        isHeld: false,
        isLiquid,
        seconds: 1 / 60,
      })
      farthest = Math.max(farthest, pose.x.at)
      longest = Math.max(longest, readStretch(pose, isLiquid).along)
      pictures += 1
    }

    return { farthest, longest, pictures }
  }

  test('it swings a little past its side, never off the screen', function swings() {
    const { farthest, longest, pictures } = flyHome(true)

    expect(farthest).toBeGreaterThan(325)
    expect(farthest).toBeLessThan(334)
    expect(longest).toBeGreaterThan(1.05)
    expect(pictures).toBeLessThan(75)
  })

  test('an app with the classic movement gets no swing and no stretch', function slides() {
    const { farthest, longest } = flyHome(false)

    expect(farthest).toBeLessThan(324.1)
    expect(longest).toBe(1)
  })

  test('longer always means thinner', function keepsVolume() {
    const pose = {
      x: { at: 0, speed: 0 },
      y: { at: 0, speed: 3000 },
      scale: { at: 1, speed: 0 },
    }
    const { along, across, degrees } = readStretch(pose, true)

    expect(along * across).toBeCloseTo(1)
    expect(along).toBeGreaterThan(1.1)
    expect(degrees).toBe(90)
  })
})
