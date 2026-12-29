import type { ReactElement } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { EndlessMove } from './endless-move'
import type { MoveStop } from './endless-move-stops'

const phone = vi.hoisted(function createPhone() {
  return {
    measuredWidth: null as number | null,
    movedRanges: [] as (number | string)[][],
  }
})

vi.mock('react-native', async function runOnAPhone(importOriginal) {
  const reactNative = await importOriginal<object>()

  class RecordedValue {
    interpolate({ outputRange }: { outputRange: (number | string)[] }) {
      phone.movedRanges.push(outputRange)

      return { outputRange }
    }
  }

  return {
    ...reactNative,
    Animated: { View: 'moving view' },
    useAnimatedValue: function recordMovements() {
      return new RecordedValue()
    },
    Platform: { OS: 'ios' },
  }
})

// Runs the component as a plain function, without a renderer.
vi.mock('react', async function replaceHooks(importOriginal) {
  const react = await importOriginal<typeof import('react')>()

  return {
    ...react,
    useEffect: vi.fn(),
    useRef: function createBox(current: unknown) {
      return { current }
    },
    useState: function readState(start: unknown) {
      if (typeof start == 'function') {
        return [start(), vi.fn()]
      }

      return [phone.measuredWidth, vi.fn()]
    },
  }
})

interface MovingViewProps {
  onLayout?: unknown
  style: [unknown, { transform?: object[] }]
}

function drawMovement(stops: MoveStop[]) {
  const movingView = EndlessMove({ stops }) as ReactElement<MovingViewProps>
  const [, movingLook] = movingView.props.style

  return { ...movingView.props, movingLook }
}

const everyKindOfMovement: { kind: string; stops: MoveStop[] }[] = [
  { kind: 'a turn', stops: [{ rotateDegrees: 0 }, { rotateDegrees: 360 }] },
  { kind: 'a fade', stops: [{ opacity: 1 }, { opacity: 0.5 }] },
  { kind: 'a growth', stops: [{ scale: 1 }, { scale: 2 }] },
  { kind: 'a way in points', stops: [{ translateX: 0 }, { translateX: 80 }] },
  {
    kind: 'a way by its width',
    stops: [{ translateXPercent: -22 }, { translateXPercent: 22 }],
  },
  {
    kind: 'a way by its width that only a later stop names',
    stops: [{ translateX: 0 }, { translateXPercent: 22 }],
  },
  { kind: 'a rest by its width', stops: [{ translateXPercent: -22 }] },
].map(function giveTime({ kind, stops }) {
  const timedStops = stops.map(function takeOneSecond(stop, stopIndex) {
    return { ...stop, milliseconds: Math.min(stopIndex, 1) * 1000 }
  })

  return { kind, stops: timedStops }
})

function forgetPhone() {
  phone.measuredWidth = null
  phone.movedRanges = []
}

// A share there closes the whole app.
function neverMovesByAShare({ stops }: { stops: MoveStop[] }) {
  drawMovement(stops)
  phone.measuredWidth = 200
  drawMovement(stops)

  const shares = phone.movedRanges.flat().filter(function isShare(place) {
    return String(place).includes('%')
  })

  expect(shares).toEqual([])
  expect(phone.movedRanges).not.toEqual([])
}

const swing: MoveStop[] = [
  { translateXPercent: -22 },
  { translateXPercent: 22, milliseconds: 1000 },
]

function standsAtItsStartUntilMeasured() {
  const { movingLook, onLayout } = drawMovement(swing)

  expect(onLayout).toBeTypeOf('function')
  expect(movingLook.transform).toContainEqual({ translateX: '-22%' })
  expect(phone.movedRanges).toEqual([])
}

function startsWhereItStood() {
  phone.measuredWidth = 200
  drawMovement(swing)

  expect(phone.movedRanges).toContainEqual([-44, 44])
}

function measuresAWidthNamedLater() {
  phone.measuredWidth = 200

  const { onLayout } = drawMovement([
    { translateX: 0 },
    { translateXPercent: 22, milliseconds: 1000 },
  ])

  expect(onLayout).toBeTypeOf('function')
  expect(phone.movedRanges).toContainEqual([0, 44])
}

describe('an endless movement on a phone', function describeEndlessMove() {
  beforeEach(forgetPhone)

  test.each(everyKindOfMovement)(
    '$kind never runs by a share of its width',
    neverMovesByAShare,
  )
  test(
    'stands at its first stop until its width is known',
    standsAtItsStartUntilMeasured,
  )
  test('starts from the place where it stood', startsWhereItStood)
  test(
    'measures a width that only a later stop needs',
    measuresAWidthNamedLater,
  )
})
