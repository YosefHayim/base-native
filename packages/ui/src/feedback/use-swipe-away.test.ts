import { describe, expect, it } from 'vitest'

import {
  isSwipedAway,
  measureSwipe,
  pickSwipeAxis,
  type ToastEdge,
} from './use-swipe-away'

interface FingerPath {
  edge: ToastEdge
  across: number
  down: number
}

function moveFinger({ edge, across, down }: FingerPath) {
  return {
    edge,
    from: { across: 100, down: 100, time: 0 },
    to: { across: 100 + across, down: 100 + down, time: 200 },
  }
}

describe('when a swipe dismisses a toast', function describeRelease() {
  it('dismisses after a far swipe to either side', function dismissesFar() {
    expect(isSwipedAway({ axis: 'across', distance: 80, speed: 0 })).toBe(true)
    expect(isSwipedAway({ axis: 'across', distance: -80, speed: 0 })).toBe(true)
  })

  it('dismisses after a short but fast swipe', function dismissesFast() {
    expect(isSwipedAway({ axis: 'across', distance: 20, speed: 1 })).toBe(true)
  })

  it('stays after a short and slow swipe', function staysAfterShort() {
    expect(isSwipedAway({ axis: 'across', distance: 40, speed: 0.1 })).toBe(
      false,
    )
  })

  it('stays when it is flicked back', function staysAfterFlickBack() {
    expect(isSwipedAway({ axis: 'across', distance: 90, speed: -1 })).toBe(
      false,
    )
  })

  it('needs less distance toward its edge', function needsLessToEdge() {
    expect(isSwipedAway({ axis: 'down', distance: 40, speed: 0 })).toBe(true)
    expect(isSwipedAway({ axis: 'down', distance: 20, speed: 0 })).toBe(false)
  })
})

describe('which way a toast follows the finger', function describeAxis() {
  it('follows sideways', function followsSideways() {
    const move = moveFinger({ edge: 'bottom', across: -30, down: 4 })

    expect(pickSwipeAxis(move)).toBe('across')
    expect(measureSwipe('across', move)).toBe(-30)
  })

  it('follows down at the bottom of the screen', function followsDown() {
    const move = moveFinger({ edge: 'bottom', across: 4, down: 30 })

    expect(pickSwipeAxis(move)).toBe('down')
  })

  it('follows up at the top of the screen', function followsUp() {
    const move = moveFinger({ edge: 'top', across: 4, down: -30 })

    expect(pickSwipeAxis(move)).toBe('down')
  })

  it('does not follow away from its edge', function staysAtEdge() {
    const upFromBottom = moveFinger({ edge: 'bottom', across: 9, down: -30 })
    const downFromTop = moveFinger({ edge: 'top', across: 9, down: 30 })

    expect(pickSwipeAxis(upFromBottom)).toBeNull()
    expect(pickSwipeAxis(downFromTop)).toBeNull()
    expect(measureSwipe('down', upFromBottom)).toBeCloseTo(0)
  })

  it('takes a small shake for a press', function ignoresShake() {
    const move = moveFinger({ edge: 'bottom', across: 5, down: 3 })

    expect(pickSwipeAxis(move)).toBeNull()
  })
})
