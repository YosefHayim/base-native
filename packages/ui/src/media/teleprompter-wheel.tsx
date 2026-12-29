import { useId, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, {
  Defs,
  G,
  Line,
  LinearGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { neverScrolls } from '../device/web-touches'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useRightToLeft } from '../hooks/use-right-to-left'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../motion/moving-marker-shape'
import {
  readKeyTarget,
  resistAtEnds,
  settleOnStep,
  type TapeScale,
} from '../sliders/tape-measure-scale'

interface ThumbWheelProps {
  value: number
  scale: TapeScale
  label: string
  spokenValue: string
  onChange: (value: number) => void
}

interface WheelDrag {
  startPageY: number
  startValue: number
}

interface Rib {
  id: number
  down: number
  // 1 in the middle of the wheel, and less where it turns away.
  nearness: number
}

// A ribbed wheel that lies half in the case, as on a radio. The thumb rolls it
// up for more.
export function ThumbWheel({
  value,
  scale,
  label,
  spokenValue,
  onChange,
}: ThumbWheelProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  // Where the thumb holds the wheel, also between two steps.
  const [heldValue, setHeldValue] = useState<number | null>(null)
  const drag = useRef<WheelDrag>({ startPageY: 0, startValue: value })

  const goal = (readWheelValue() / scale.step) * DEGREES_PER_STEP
  const turn = useWheelTurn(goal, heldValue != null)

  function readWheelValue(): number {
    if (heldValue == null) {
      return value
    }

    return clingToStep(resistAtEnds(heldValue, scale), scale)
  }

  function changeValue(nextValue: number) {
    if (nextValue == value) {
      return
    }

    vibrate('tick')
    onChange(nextValue)
  }

  function hold(event: GestureResponderEvent) {
    drag.current = { startPageY: event.nativeEvent.pageY, startValue: value }
    setHeldValue(value)

    // On Android, a list around it would take the finger away without this.
    return true
  }

  function roll(event: GestureResponderEvent) {
    const { startPageY, startValue } = drag.current
    const rolledUp = startPageY - event.nativeEvent.pageY
    const nextValue = startValue + (rolledUp / PIXELS_PER_STEP) * scale.step

    setHeldValue(nextValue)
    changeValue(settleOnStep(nextValue, scale))
  }

  function letGo() {
    setHeldValue(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextValue = readKeyTarget(event.nativeEvent.key, value, {
      ...scale,
      pageSteps: 4,
      isRightToLeft,
    })

    if (nextValue == null) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    changeValue(nextValue)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeValue(settleOnStep(value + scale.step, scale))
        return

      case 'decrement':
        changeValue(settleOnStep(value - scale.step, scale))
    }
  }

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: scale.min,
        max: scale.max,
        now: value,
        text: spokenValue,
      }}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onResponderGrant={hold}
      onResponderMove={roll}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={takeTouch}
      style={looks.wheel}
      tabIndex={0}
    >
      <View style={looks.drawing}>
        <WheelDrawing turn={turn} />
      </View>
    </View>
  )
}

function WheelDrawing({ turn }: { turn: number }) {
  const design = useDesign()

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const roundId = `prompter-wheel-${drawingId}`

  return (
    <Svg height={WHEEL_HEIGHT} width={WHEEL_WIDTH}>
      <Defs>
        <LinearGradient id={roundId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.85} />
          <Stop offset="0.32" stopColor={SHADE} stopOpacity={0.2} />
          <Stop offset="0.46" stopColor={LIGHT} stopOpacity={0.12} />
          <Stop offset="0.68" stopColor={SHADE} stopOpacity={0.24} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.85} />
        </LinearGradient>
      </Defs>

      <Rect
        fill={design.viewerControlPressed}
        height={WHEEL_HEIGHT}
        width={WHEEL_WIDTH}
      />

      {listRibs(turn).map(function showRib({ id, down, nearness }) {
        const thickness = roundForPath(5 * nearness)

        return (
          <G key={id}>
            <Line
              stroke={SHADE}
              strokeOpacity={0.55}
              strokeWidth={thickness}
              x1={0}
              x2={WHEEL_WIDTH}
              y1={down}
              y2={down}
            />
            <Line
              stroke={LIGHT}
              strokeOpacity={roundForPath(0.42 * nearness)}
              strokeWidth={1.25}
              x1={0}
              x2={WHEEL_WIDTH}
              y1={roundForPath(down + thickness / 2 + 0.6)}
              y2={roundForPath(down + thickness / 2 + 0.6)}
            />
          </G>
        )
      })}

      <Rect
        fill={`url(#${roundId})`}
        height={WHEEL_HEIGHT}
        width={WHEEL_WIDTH}
      />
    </Svg>
  )
}

// A wheel seen from the side: the ribs stand close together where it turns away.
function listRibs(turn: number): Rib[] {
  const firstRib = Math.ceil((turn - WIDEST_ANGLE) / DEGREES_PER_STEP)
  const lastRib = Math.floor((turn + WIDEST_ANGLE) / DEGREES_PER_STEP)
  const ribCount = lastRib - firstRib + 1

  return Array.from({ length: ribCount }, function placeRib(_, position) {
    const id = firstRib + position
    const angle = ((id * DEGREES_PER_STEP - turn) * Math.PI) / 180

    return {
      id,
      down: roundForPath(WHEEL_RADIUS + Math.sin(angle) * WHEEL_RADIUS),
      nearness: roundForPath(Math.cos(angle)),
    }
  })
}

function useWheelTurn(goal: number, isHeld: boolean): number {
  const wheel = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose: function rollOn({ pose, seconds }) {
      return moveSpring({ spring: pose, goal, ...pickPull(isHeld), seconds })
    },
    isStill: function isAtRest(pose) {
      return isSpringStill(pose, goal)
    },
  })

  return wheel.at
}

function pickPull(isHeld: boolean) {
  if (isHeld) {
    return { stiffness: 2600, damping: 0.9 }
  }

  return { stiffness: 520, damping: 0.62 }
}

// The wheel clings to each step and slips quickly to the next one.
function clingToStep(heldValue: number, scale: TapeScale): number {
  const nearestValue = settleOnStep(heldValue, scale)
  const awayInSteps = (heldValue - nearestValue) / scale.step

  if (Math.abs(awayInSteps) > 0.5) {
    return heldValue
  }

  return nearestValue + 4 * awayInSteps ** 3 * scale.step
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}

const WHEEL_WIDTH = 32
const WHEEL_HEIGHT = 132
const WHEEL_RADIUS = WHEEL_HEIGHT / 2
const DEGREES_PER_STEP = 14
const WIDEST_ANGLE = 82
// The arc of one step, so the rib stays under the thumb.
const PIXELS_PER_STEP = 16

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

// Light and shade are the same in every design.
const LIGHT = '#ffffff'
const SHADE = '#000000'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // Wider than what is seen, so a thumb finds it.
    wheel: {
      width: 44,
      height: WHEEL_HEIGHT,
      alignItems: 'center',
      borderRadius: design.radiusLarge,
      outlineColor: design.viewerInk,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    drawing: {
      width: WHEEL_WIDTH,
      height: WHEEL_HEIGHT,
      overflow: 'hidden',
      borderRadius: 7,
      borderCurve: 'continuous',
      boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.16)',
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
