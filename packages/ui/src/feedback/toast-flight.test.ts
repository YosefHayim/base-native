import { describe, expect, it } from 'vitest'

import {
  type FlightRoute,
  OPEN_MILLISECONDS,
  planToastArrival,
  planToastReturn,
  type ToastOpening,
} from './toast-flight-plan'

const buttonBelow: FlightRoute = {
  button: { left: 20, top: 200, width: 96, height: 44, radius: 8 },
  toast: { width: 340, height: 60, radius: 12 },
  opening: 'even',
}

const OPENINGS: readonly ToastOpening[] = ['even', 'uneven', 'heavy']

function planArrival(route: FlightRoute) {
  const plan = planToastArrival(route)

  if (plan == null) {
    throw new Error('Expected a way from the button to the toast')
  }

  return plan
}

function planReturn(route: FlightRoute) {
  const plan = planToastReturn(route)

  if (plan == null) {
    throw new Error('Expected a way from the toast to the button')
  }

  return plan
}

function findFrameAt(route: FlightRoute, milliseconds: number) {
  const frame = planArrival(route).frames.find(function isLater(shown) {
    return shown.milliseconds >= milliseconds
  })

  if (frame == null) {
    throw new Error(`Nothing is drawn after ${milliseconds} milliseconds`)
  }

  return frame
}

describe('a toast that comes out of its button', function describeArrival() {
  it.each(OPENINGS)(
    'ends exactly at its place when it opens %s',
    function endsAtPlace(opening) {
      const { frames } = planArrival({ ...buttonBelow, opening })
      const last = frames.at(-1)

      expect(last?.left).toBeCloseTo(0, 0)
      expect(last?.right).toBeCloseTo(340, 0)
      expect(last?.top).toBeCloseTo(0, 0)
      expect(last?.bottom).toBeCloseTo(60, 0)
      expect(last?.words).toBeCloseTo(1, 1)
    },
  )

  it.each(OPENINGS)(
    'can be read after half a second when it opens %s',
    function canBeRead(opening) {
      const frame = findFrameAt({ ...buttonBelow, opening }, 500)

      expect(frame.words).toBeGreaterThan(0.95)
    },
  )

  it('holds on to its button for longer than a blink', function holdsOn() {
    const { frames } = planArrival(buttonBelow)

    // Until the drop has left the button there is no neck to see. Later only its
    // rest hangs on the drop, and the picture moves with it.
    const withSeenNeck = frames.filter(function hasNeck(frame) {
      const isAtButton = frame.neckTop + 42 == buttonBelow.button.top

      return frame.bottom < 199 && frame.neck != null && isAtButton
    })
    const first = withSeenNeck[0]?.milliseconds ?? 0
    const last = withSeenNeck.at(-1)?.milliseconds ?? 0

    expect(last - first).toBeGreaterThan(70)
    expect(last).toBeLessThan(OPEN_MILLISECONDS)
  })

  it('opens every kind in its own way', function opensDifferently() {
    const soon = OPEN_MILLISECONDS + 65
    const even = findFrameAt(buttonBelow, soon)
    const uneven = findFrameAt({ ...buttonBelow, opening: 'uneven' }, soon)
    const heavy = findFrameAt(
      { ...buttonBelow, opening: 'heavy' },
      OPEN_MILLISECONDS + 120,
    )

    expect(Math.abs(340 - even.right - even.left)).toBeLessThan(4)
    expect(340 - uneven.right).toBeGreaterThan(uneven.left + 60)
    expect(heavy.bottom - heavy.top).toBeLessThan(57)
  })

  it('comes down when its button is above', function comesDown() {
    const buttonAbove = { ...buttonBelow.button, top: -184 }
    const up = planArrival(buttonBelow)
    const down = planArrival({ ...buttonBelow, button: buttonAbove })

    for (const [order, frame] of up.frames.entries()) {
      expect(down.frames[order]?.top).toBeCloseTo(60 - frame.bottom)
      expect(down.frames[order]?.bottom).toBeCloseTo(60 - frame.top)
    }

    expect(down.buttonLine).toBeCloseTo(-141)
  })

  it('has no way where it lies over its button', function hasNoWay() {
    const underToast = { ...buttonBelow.button, top: 10 }

    expect(planToastArrival({ ...buttonBelow, button: underToast })).toBeNull()
    expect(planToastReturn({ ...buttonBelow, button: underToast })).toBeNull()
  })
})

describe('a toast that is undone', function describeReturn() {
  it('ends inside its button, where nothing of it is drawn', function endsInside() {
    const plan = planReturn(buttonBelow)
    const last = plan.frames.at(-1)

    expect(last?.top).toBeGreaterThan(plan.buttonLine)
    expect(last?.left).toBeCloseTo(68 - 13, 0)
    expect(last?.words).toBe(0)
  })
})
