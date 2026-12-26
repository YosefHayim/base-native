import { describe, expect, it } from 'vitest'

import { pickSlot, placeArc } from './thumb-menu-arc'

const screen = { width: 390, height: 800 }
const middle = { x: 200, y: 500 }

function isOnScreen(place: { x: number; y: number }) {
  const isAcross = place.x >= 26 && place.x <= screen.width - 26
  const isDown = place.y >= 26 && place.y <= screen.height - 26

  return isAcross && isDown
}

describe('thumb menu arc', function arcRules() {
  it('keeps every action on the screen, even from a corner', function corner() {
    const corners = [
      { x: 10, y: 10 },
      { x: 380, y: 10 },
      { x: 10, y: 790 },
      { x: 380, y: 790 },
    ]

    for (const finger of corners) {
      const arc = placeArc({ finger, screen, count: 6 })

      expect(arc.places.every(isOnScreen)).toBe(true)
    }
  })

  it('opens above the finger, leaning away from the hand', function lean() {
    const right = placeArc({ finger: { x: 250, y: 500 }, screen, count: 3 })
    const left = placeArc({ finger: { x: 140, y: 500 }, screen, count: 3 })

    expect(right.angles[1]).toBeCloseTo(-120)
    expect(left.angles[1]).toBeCloseTo(-60)
  })

  it('picks the action the finger slides toward', function slide() {
    const arc = placeArc({ finger: middle, screen, count: 4 })

    for (const [slot, place] of arc.places.entries()) {
      expect(pickSlot(arc, middle, place)).toBe(slot)
    }
  })

  it('picks nothing back in the middle, far off or behind', function cancel() {
    const arc = placeArc({ finger: middle, screen, count: 4 })

    expect(pickSlot(arc, middle, { x: 210, y: 490 })).toBeNull()
    expect(pickSlot(arc, middle, { x: 200, y: 100 })).toBeNull()
    expect(pickSlot(arc, middle, { x: 200, y: 600 })).toBeNull()
  })
})
