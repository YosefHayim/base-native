import { type ReactNode, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type DimensionValue,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { type Direction, useDirection } from '../design/direction'
import { keepBetween } from '../device/keep-between'
import { scrollsUpAndDown } from '../device/web-touches'
import { useOwnValue } from '../hooks/use-own-value'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

interface ImageComparisonProps {
  before: ReactNode
  after: ReactNode
  label: string
  beforeLabel?: string
  afterLabel?: string
  value?: number
  defaultValue?: number
  onValueChange?: (percentBefore: number) => void
  step?: number
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ComparisonDrag {
  startX: number
  startPercent: number
  hasMoved: boolean
}

interface HandleDrag {
  startPercent: number
  movedX: number
  width: number
  direction: Direction
}

interface CornerLabelProps {
  label: string | undefined
  corner: 'start' | 'end'
}

export function ImageComparison({
  before,
  after,
  label,
  beforeLabel,
  afterLabel,
  value,
  defaultValue = 50,
  onValueChange,
  step = 5,
  disabled = false,
  style,
  entrance,
}: ImageComparisonProps) {
  const looks = useLooks(describeLooks)
  const direction = useDirection()
  const [currentPercent, setCurrentPercent] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const width = useRef(0)
  const drag = useRef<ComparisonDrag | null>(null)

  const percent = keepInRange(currentPercent)
  const spokenPercent = Math.round(percent)

  function changePercent(nextPercent: number) {
    const keptPercent = keepInRange(nextPercent)

    if (disabled || keptPercent == percent) {
      return
    }

    setCurrentPercent(keptPercent)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    width.current = event.nativeEvent.layout.width
  }

  function canDrag() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      startX: event.nativeEvent.pageX,
      startPercent: percent,
      hasMoved: false,
    }
  }

  function followDrag(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedX = event.nativeEvent.pageX - drag.current.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      drag.current.hasMoved = true
    }

    if (drag.current.hasMoved == false) {
      return
    }

    const nextPercent = dragHandle({
      startPercent: drag.current.startPercent,
      movedX,
      width: width.current,
      direction,
    })

    changePercent(nextPercent)
  }

  // A tap without a drag brings the handle to the finger.
  function finishDrag(event: GestureResponderEvent) {
    const isTap = drag.current?.hasMoved == false

    drag.current = null

    if (isTap && width.current > 0) {
      changePercent(
        readTappedPercent({
          tappedX: event.nativeEvent.locationX,
          width: width.current,
          direction,
        }),
      )
    }
  }

  function forgetDrag() {
    drag.current = null
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canDrag,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: finishDrag,
    onLose: forgetDrag,
  })

  function handleKeyDown(event: KeyDownEvent) {
    const nextPercent = readKeyedPercent({
      key: event.nativeEvent.key,
      percent,
      step,
      direction,
    })

    if (nextPercent == null) {
      return
    }

    event.preventDefault()
    changePercent(nextPercent)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changePercent(percent + step)
        return

      case 'decrement':
        changePercent(percent - step)
    }
  }

  // The pictures ignore touches, so a tap is measured from the edge of the
  // control and a browser does not start to drag the picture itself.
  return (
    <Entrance preset={entrance} style={[looks.root, style]}>
      <View {...frameTouches}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          accessibilityState={{ disabled }}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: spokenPercent,
            text: describePercent(spokenPercent, beforeLabel),
          }}
          accessible
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          style={[looks.frame, disabled && looks.frameDisabled]}
          tabIndex={pickTabIndex(disabled)}
          {...pictureTouches}
        >
          <View style={looks.still}>
            {after}
            <CornerLabel corner="end" label={afterLabel} />
          </View>

          <View style={[looks.uncovered, { width: `${percent}%` }]}>
            <View style={[looks.fullWidth, { width: readFullWidth(percent) }]}>
              {before}
              <CornerLabel corner="start" label={beforeLabel} />
            </View>
          </View>

          <View style={[looks.divider, { start: `${percent}%` }]}>
            <View style={looks.handle}>
              <HandleArrows />
            </View>
          </View>
        </View>
      </View>
    </Entrance>
  )
}

function CornerLabel({ label, corner }: CornerLabelProps) {
  const looks = useLooks(describeLooks)

  if (label == null) {
    return null
  }

  return (
    <View style={[looks.label, pickCornerLook(corner, looks)]}>
      <Text numberOfLines={1} style={looks.labelWords}>
        {label}
      </Text>
    </View>
  )
}

function HandleArrows() {
  const design = useDesign()

  return (
    <Svg height={20} viewBox="0 0 20 20" width={20}>
      <Path
        d="M7.5 6 L3.5 10 L7.5 14 M12.5 6 L16.5 10 L12.5 14"
        fill="none"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
      />
    </Svg>
  )
}

const HANDLE_SIDE = 40
const DIVIDER_WIDTH = 2
const SHORTEST_DRAG = 4

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
    },
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    frameDisabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    still: {
      width: '100%',
      pointerEvents: 'none',
    },
    uncovered: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    fullWidth: {
      height: '100%',
    },
    divider: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: DIVIDER_WIDTH,
      marginStart: -DIVIDER_WIDTH / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
      pointerEvents: 'none',
    },
    handle: {
      width: HANDLE_SIDE,
      height: HANDLE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: HANDLE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    label: {
      position: 'absolute',
      bottom: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    labelAtStart: {
      start: 12,
    },
    labelAtEnd: {
      end: 12,
    },
    labelWords: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickCornerLook(corner: 'start' | 'end', looks: Looks) {
  switch (corner) {
    case 'start':
      return looks.labelAtStart

    case 'end':
      return looks.labelAtEnd
  }
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

function describePercent(percent: number, beforeLabel: string | undefined) {
  if (beforeLabel == null) {
    return `${percent}%`
  }

  return `${percent}% ${beforeLabel}`
}

// The part that shows "before" gets narrower, but what is in it must not. Its
// width is written as a share of that narrow part: half open is 200%.
function readFullWidth(percent: number): DimensionValue {
  if (percent == 0) {
    return '100%'
  }

  return `${(100 / percent) * 100}%`
}

// Keeps one decimal: with whole percents the handle would jump on a wide picture.
export function keepInRange(percent: number): number {
  const roundedPercent = Math.round(percent * 10) / 10

  return keepBetween(roundedPercent, 0, 100)
}

export function dragHandle({
  startPercent,
  movedX,
  width,
  direction,
}: HandleDrag): number {
  if (width == 0) {
    return startPercent
  }

  const movedPercent = (movedX / width) * 100

  if (direction == 'rtl') {
    return keepInRange(startPercent - movedPercent)
  }

  return keepInRange(startPercent + movedPercent)
}

interface ComparisonTap {
  tappedX: number
  width: number
  direction: Direction
}

export function readTappedPercent({
  tappedX,
  width,
  direction,
}: ComparisonTap): number {
  if (direction == 'rtl') {
    return dragHandle({ startPercent: 100, movedX: tappedX, width, direction })
  }

  return dragHandle({ startPercent: 0, movedX: tappedX, width, direction })
}

interface ComparisonKey {
  key: string
  percent: number
  step: number
  direction: Direction
}

export function readKeyedPercent({
  key,
  percent,
  step,
  direction,
}: ComparisonKey): number | null {
  const forwardKey = pickForwardKey(direction)

  switch (key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      if (key == forwardKey) {
        return keepInRange(percent + step)
      }

      return keepInRange(percent - step)

    case 'ArrowUp':
      return keepInRange(percent + step)

    case 'ArrowDown':
      return keepInRange(percent - step)

    case 'Home':
      return 0

    case 'End':
      return 100

    default:
      return null
  }
}

function pickForwardKey(direction: Direction) {
  if (direction == 'rtl') {
    return 'ArrowLeft'
  }

  return 'ArrowRight'
}

prepareLooks(describeLooks)
