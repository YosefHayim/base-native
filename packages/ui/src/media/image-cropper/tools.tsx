import { type ReactNode, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Line } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import { FINE_TURN_LIMIT } from './crop'
import { writePercent } from './photo'

interface CropBarProps {
  label: string
  amount: number
  disabled: boolean
  onAmountChange: (amount: number) => void
  onHeldChange: (isHeld: boolean) => void
}

interface ZoomBarProps extends CropBarProps {
  maxZoom: number
}

interface AdjustBarProps extends CropBarProps {
  least: number
  most: number
  step: number
  words: string
  readAmount: (drag: BarDrag) => number
  children: ReactNode
}

interface BarDrag {
  startAmount: number
  startAcross: number
  movedAcross: number
  width: number
}

interface CropButtonProps {
  label: string
  disabled: boolean
  onPress: () => void
  children: ReactNode
}

const VISIBLE_DEGREES = 30
const THUMB_SIDE = 20
const TRACK_HEIGHT = 4
const TICK_AREA_HEIGHT = 18
const STILL_DISTANCE = 6
const RULER_DEGREES = listRulerDegrees()

export function TurnRuler({
  label,
  amount,
  disabled,
  onAmountChange,
  onHeldChange,
}: CropBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = writeDegrees(amount)

  function readTurnedAmount({ startAmount, movedAcross, width }: BarDrag) {
    const turned = startAmount - (movedAcross / width) * VISIBLE_DEGREES

    // Straight is what people look for, so it holds on a little.
    if (Math.abs(turned) < 0.5) {
      return 0
    }

    return Math.round(turned * 10) / 10
  }

  function drawTick(degrees: number) {
    const place = 0.5 + (degrees - amount) / VISIBLE_DEGREES

    if (place < 0 || place > 1) {
      return null
    }

    const left = writePercent(place)
    const tick = pickTick(degrees)
    const nearness = 1 - Math.abs(place - 0.5) * 2

    return (
      <Line
        key={degrees}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeOpacity={tick.strength * Math.min(nearness * 1.6, 1)}
        strokeWidth={1.25}
        x1={left}
        x2={left}
        y1={TICK_AREA_HEIGHT - tick.height}
        y2={TICK_AREA_HEIGHT - 1}
      />
    )
  }

  return (
    <AdjustBar
      amount={amount}
      disabled={disabled}
      label={label}
      least={-FINE_TURN_LIMIT}
      most={FINE_TURN_LIMIT}
      onAmountChange={onAmountChange}
      onHeldChange={onHeldChange}
      readAmount={readTurnedAmount}
      step={0.5}
      words={words}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.degrees}>
        {words}
      </Text>
      <View style={styles.ruler}>
        <Svg height={TICK_AREA_HEIGHT} width="100%">
          {RULER_DEGREES.map(drawTick)}
        </Svg>
        <View style={styles.pointer} />
      </View>
    </AdjustBar>
  )
}

export function ZoomBar({
  label,
  amount,
  maxZoom,
  disabled,
  onAmountChange,
  onHeldChange,
}: ZoomBarProps) {
  const styles = useStyles(createStyles)
  const range = Math.max(maxZoom - 1, 0.01)
  const thumbPlace = writePercent((amount - 1) / range)

  function readZoomedAmount({ startAcross, movedAcross, width }: BarDrag) {
    const across = startAcross + movedAcross - THUMB_SIDE / 2

    return 1 + (across / (width - THUMB_SIDE)) * range
  }

  return (
    <AdjustBar
      amount={amount}
      disabled={disabled}
      label={label}
      least={1}
      most={maxZoom}
      onAmountChange={onAmountChange}
      onHeldChange={onHeldChange}
      readAmount={readZoomedAmount}
      step={0.1}
      words={`${amount.toFixed(1)}×`}
    >
      <View style={styles.track}>
        <View style={[styles.trackFill, { width: thumbPlace }]} />
        <View style={[styles.thumb, { start: thumbPlace }]} />
      </View>
    </AdjustBar>
  )
}

function AdjustBar({
  label,
  amount,
  least,
  most,
  step,
  words,
  disabled,
  readAmount,
  onAmountChange,
  onHeldChange,
  children,
}: AdjustBarProps) {
  const styles = useStyles(createStyles)
  const width = useRef(0)
  const drag = useRef({ pageX: 0, across: 0, amount: 0, hasMoved: false })

  function changeAmount(nextAmount: number) {
    if (disabled) {
      return
    }

    onAmountChange(Math.min(Math.max(nextAmount, least), most))
  }

  function rememberWidth(event: LayoutChangeEvent) {
    width.current = event.nativeEvent.layout.width
  }

  function canTakeTouch() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    const { pageX, locationX } = event.nativeEvent

    drag.current = { pageX, across: locationX, amount, hasMoved: false }
    onHeldChange(true)
  }

  function followDrag(event: GestureResponderEvent) {
    const movedAcross = event.nativeEvent.pageX - drag.current.pageX

    if (Math.abs(movedAcross) > STILL_DISTANCE) {
      drag.current.hasMoved = true
    }

    if (drag.current.hasMoved) {
      moveTo(movedAcross)
    }
  }

  function moveTo(movedAcross: number) {
    if (width.current == 0) {
      return
    }

    const nextAmount = readAmount({
      startAmount: drag.current.amount,
      startAcross: drag.current.across,
      movedAcross,
      width: width.current,
    })

    changeAmount(nextAmount)
  }

  function finishDrag() {
    onHeldChange(false)

    if (drag.current.hasMoved == false) {
      moveTo(0)
    }
  }

  function cancelDrag() {
    onHeldChange(false)
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: finishDrag,
    onLose: cancelDrag,
  })

  function handleKeyDown(event: KeyDownEvent) {
    const nextAmount = readAmountAfterKey(event.nativeEvent.key)

    if (nextAmount == null) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    changeAmount(nextAmount)
  }

  function readAmountAfterKey(key: string) {
    switch (key) {
      case 'ArrowRight':
      case 'ArrowUp':
        return amount + step

      case 'ArrowLeft':
      case 'ArrowDown':
        return amount - step

      case 'PageUp':
        return amount + step * 10

      case 'PageDown':
        return amount - step * 10

      case 'Home':
        return least

      case 'End':
        return most

      default:
        return null
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeAmount(amount + step)
        return

      case 'decrement':
        changeAmount(amount - step)
    }
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeAmount() {
    if (Platform.OS == 'web') {
      const now = Math.round(amount * 100) / 100

      return {
        'aria-valuemin': least,
        'aria-valuemax': most,
        'aria-valuenow': now,
        'aria-valuetext': words,
      }
    }

    return { 'aria-valuetext': words }
  }

  return (
    <BackSwipeHold disabled={disabled} style={styles.barFrame}>
      <View {...frameTouches} style={styles.barFrame}>
        <View
          {...pictureTouches}
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          aria-disabled={disabled}
          {...describeAmount()}
          accessible
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          style={styles.bar}
          tabIndex={pickTabIndex(disabled)}
        >
          <View pointerEvents="none">{children}</View>
        </View>
      </View>
    </BackSwipeHold>
  )
}

export function CropButton({
  label,
  disabled,
  onPress,
  children,
}: CropButtonProps) {
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.button,
      pressed && styles.buttonPressed,
      disabled && styles.buttonResting,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={pickButtonLook}
    >
      {children}
    </Pressable>
  )
}

export function ZoomSign({ name }: { name: 'minus' | 'plus' }) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View aria-hidden={true} style={styles.zoomSign}>
      <Icon color={design.mutedForeground} height={16} name={name} width={16} />
    </View>
  )
}

export function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function listRulerDegrees() {
  const degrees = []
  let nextDegree = -FINE_TURN_LIMIT

  while (nextDegree <= FINE_TURN_LIMIT) {
    degrees.push(nextDegree)
    nextDegree += 1
  }

  return degrees
}

function pickTick(degrees: number) {
  if (degrees == 0) {
    return { height: 14, strength: 1 }
  }

  if (degrees % 5 == 0) {
    return { height: 10, strength: 0.7 }
  }

  return { height: 6, strength: 0.32 }
}

function writeDegrees(degrees: number) {
  const amount = `${Math.abs(degrees).toFixed(1)}°`

  if (degrees < 0) {
    return `−${amount}`
  }

  return amount
}

function createStyles(design: Design) {
  const buttonSide = design.controlHeightLarge

  const styles = StyleSheet.create({
    barFrame: {
      flex: 1,
    },
    bar: {
      flexGrow: 1,
      minHeight: buttonSide,
      justifyContent: 'center',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    degrees: {
      color: design.foreground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 18,
      textAlign: 'center',
    },
    ruler: {
      height: TICK_AREA_HEIGHT,
      alignItems: 'center',
    },
    pointer: {
      position: 'absolute',
      bottom: 0,
      width: 2.5,
      height: TICK_AREA_HEIGHT,
      borderRadius: 2,
      backgroundColor: design.primaryInk,
    },
    track: {
      height: TRACK_HEIGHT,
      marginHorizontal: THUMB_SIDE / 2,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: design.switchTrack,
    },
    trackFill: {
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: design.primary,
    },
    thumb: {
      position: 'absolute',
      top: (TRACK_HEIGHT - THUMB_SIDE) / 2,
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      marginStart: -THUMB_SIDE / 2,
      borderWidth: 1.5,
      borderColor: design.primary,
      borderRadius: THUMB_SIDE / 2,
      backgroundColor: design.background,
    },
    button: {
      width: buttonSide,
      height: buttonSide,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    buttonPressed: {
      backgroundColor: design.secondaryPressed,
    },
    buttonResting: {
      opacity: design.disabledOpacity,
    },
    zoomSign: {
      width: buttonSide,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
