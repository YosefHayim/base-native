import { describe, expect, test } from 'vitest'

import { createRestingGrowth } from '../motion/growing-shape'
import {
  canTitleTravel,
  moveMorph,
  placeMorph,
  readMorphPicture,
  readTitlePicture,
} from './morph-button-places'

const window = { width: 390, height: 800 }
const panel = { width: 260, height: 200 }
const button = { left: 60, top: 100, width: 120, height: 40 }
const usual = { button, panel, window, isRightToLeft: false }

describe('where the open button stands', function describePlace() {
  test('it covers the button and hangs down from it', function hangsDown() {
    expect(placeMorph({ ...usual, align: 'start' })).toEqual({
      left: 60,
      top: 100,
      width: 260,
      height: 200,
    })
  })

  test('low on the screen it grows up from the button', function growsUp() {
    const lowButton = { ...button, top: 700 }
    const place = placeMorph({ ...usual, button: lowButton, align: 'start' })

    expect(place.top + place.height).toBe(740)
  })

  test('it never leaves the window', function staysInside() {
    const lastButton = { ...button, left: 262 }
    const place = placeMorph({ ...usual, button: lastButton, align: 'start' })

    expect(place.left + place.width).toBe(382)
  })

  test('the start is the right edge where reading starts at the right', function mirrors() {
    const place = placeMorph({
      ...usual,
      button: { ...button, left: 250 },
      align: 'start',
      isRightToLeft: true,
    })

    expect(place.left + place.width).toBe(370)
  })
})

describe('the way there and back', function describeMovement() {
  const to = { left: 60, top: 100, width: 260, height: 200 }
  const change = { from: button, to, radiusFrom: 8, radiusTo: 14 }

  function moveFrom(start: number, goal: number) {
    let pose = createRestingGrowth(start)

    return Array.from({ length: 60 }, function drawPicture() {
      pose = moveMorph({ pose, goal, strength: 'calm', seconds: 1 / 60 })

      return readMorphPicture({ ...change, pose })
    })
  }

  test('it opens to the side first and swings a little past its size', function opens() {
    const pictures = moveFrom(0, 1)
    const widths = pictures.map(function readWidth({ plate }) {
      return plate.width
    })

    expect(Math.max(...widths)).toBeGreaterThan(261)
    expect(Math.max(...widths)).toBeLessThan(270)
    expect(pictures[4]?.plate.width).toBeGreaterThan(170)
    expect(pictures[4]?.plate.height).toBeLessThan(120)
  })

  test('on the way back it never gets smaller than the button', function closes() {
    for (const { plate } of moveFrom(1, 0)) {
      expect(plate.width).toBeGreaterThanOrEqual(119.9)
      expect(plate.height).toBeGreaterThanOrEqual(39.9)
    }
  })

  test('closed it looks like the button and open like the panel', function changesLook() {
    const closed = readMorphPicture({ ...change, pose: createRestingGrowth(0) })
    const open = readMorphPicture({ ...change, pose: createRestingGrowth(1) })

    expect(closed).toMatchObject({
      plate: button,
      radius: 8,
      buttonShare: 1,
      faceShare: 1,
      contentShare: 0,
    })
    expect(open).toMatchObject({
      plate: to,
      radius: 14,
      buttonShare: 0,
      faceShare: 0,
      contentShare: 1,
    })
  })
})

describe('the words of the button', function describeTitle() {
  const label = { left: 76, top: 110, width: 88, height: 20 }
  const title = { left: 76, top: 116, width: 110, height: 25 }

  test('they become the title', function travels() {
    const start = { label, title, pose: createRestingGrowth(0) }
    const end = { label, title, pose: createRestingGrowth(1) }

    expect(canTitleTravel(label, title)).toBe(true)
    expect(readTitlePicture(start)).toEqual({ left: 76, top: 110, scale: 0.8 })
    expect(readTitlePicture(end)).toEqual({ left: 76, top: 116, scale: 1 })
  })

  test('other words, or a title in two lines, only fade', function staysPut() {
    expect(canTitleTravel(label, { ...title, height: 50 })).toBe(false)
    expect(canTitleTravel(label, { ...title, width: 200 })).toBe(false)
  })
})
