import { describe, expect, it } from 'vitest'

import {
  findEmptiestPlace,
  findLanding,
  findNearestPlace,
  findNextPlace,
  isOverTarget,
  isPulledFree,
  leanWhileCarried,
  readFold,
  readLifted,
  type StickerPlace,
  turnSticker,
} from './sticker-peel-rules'

const page = { x: 20, y: 100, width: 300, height: 200 }

describe('peeling a sticker', () => {
  it('lifts more of the sticker the further it is pulled', () => {
    const littleLifted = readLifted({ x: 0, y: -10 }, 80)
    const moreLifted = readLifted({ x: 0, y: -50 }, 80)

    expect(moreLifted).toBeGreaterThan(littleLifted)
  })

  it('holds on until it is pulled almost its own size', () => {
    expect(isPulledFree({ x: 0, y: -60 }, 80)).toBe(false)
    expect(isPulledFree({ x: 0, y: -78 }, 80)).toBe(true)
  })

  it('comes up first at the edge that faces away from the finger', () => {
    const pulledUp = { x: 0, y: -1 }
    const fold = readFold({
      direction: pulledUp,
      lifted: 0,
      cornerRadius: 0.5,
    })

    expect(fold.y).toBe(1)
    expect(fold.x).toBe(0.5)
  })

  it('starts at the corner of a square, not beside it', () => {
    const towardTopLeft = { x: -Math.SQRT1_2, y: -Math.SQRT1_2 }
    const square = { direction: towardTopLeft, lifted: 0, cornerRadius: 0.2 }
    const circle = { ...square, cornerRadius: 0.5 }

    expect(readFold(square).x).toBeGreaterThan(readFold(circle).x)
  })
})

describe('putting a sticker on the page', () => {
  it('sticks only when its middle is over the page', () => {
    expect(isOverTarget({ x: 30, y: 110 }, page)).toBe(true)
    expect(isOverTarget({ x: 10, y: 110 }, page)).toBe(false)
    expect(isOverTarget({ x: 30, y: 320 }, page)).toBe(false)
  })

  it('lands where it was let go, as a share of the page', () => {
    const landing = findLanding({
      center: { x: 170, y: 200 },
      target: page,
      size: 60,
    })

    expect(landing).toEqual({ x: 0.5, y: 0.5 })
  })

  it('never hangs over the edge of the page', () => {
    const landing = findLanding({
      center: { x: 21, y: 299 },
      target: page,
      size: 60,
    })

    expect(landing).toEqual({ x: 0.1, y: 0.85 })
  })

  it('goes to the emptiest place when it is pressed', () => {
    expect(findEmptiestPlace([]).place).toBe('middle')
    expect(findEmptiestPlace([{ x: 0.8, y: 0.8 }]).place).toBe('topLeft')
  })

  it('takes the lower place when two are as empty', () => {
    const inTheMiddle = { x: 0.5, y: 0.5 }

    expect(findEmptiestPlace([inTheMiddle]).y).toBe(0.82)
  })

  it('keeps to the places that the app left free', () => {
    const free: StickerPlace[] = ['right', 'bottom']
    const onTheRight = { x: 0.82, y: 0.5 }
    const below = { x: 0.5, y: 0.82 }

    expect(findEmptiestPlace([], free).place).toBe('right')
    expect(findEmptiestPlace([onTheRight], free).place).toBe('bottom')
    expect(findEmptiestPlace([onTheRight, below], free).place).toBe('topLeft')
  })
})

describe('moving a sticker that is on the page', () => {
  it('is named by the place it is nearest to', () => {
    expect(findNearestPlace({ x: 0.9, y: 0.1 }).place).toBe('topRight')
    expect(findNearestPlace({ x: 0.45, y: 0.55 }).place).toBe('middle')
  })

  it('visits every place and then leaves the page', () => {
    expect(findNextPlace({ x: 0.18, y: 0.18 })?.place).toBe('top')
    expect(findNextPlace({ x: 0.82, y: 0.82 })).toBeUndefined()
  })

  it('leans to the side it is carried to, but only a little', () => {
    expect(leanWhileCarried(0, 100)).toBe(5)
    expect(leanWhileCarried(0, -900)).toBe(-9)
  })

  it('never turns so far that it is hard to read', () => {
    expect(turnSticker(23, 4)).toBe(24)
    expect(turnSticker(-23, -4)).toBe(-24)
  })
})
