import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { KEEP_FINGER } from '../../device/keep-finger'
import { neverScrolls } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { slideWhileFilming } from './zoom'

interface CameraShutterProps {
  label: string
  holdLabel: string
  films: boolean
  canHoldToFilm: boolean
  recording: boolean
  disabled: boolean
  timeShare: number
  zoomPlace: number
  zoomStepCount: number
  onCapture: () => void
  onRecordingChange: (recording: boolean) => void
  onZoomPlaceChange: (place: number) => void
}

interface ShutterPress {
  pageY: number
  zoomPlace: number
}

export const SHUTTER_SIDE = 76

export function CameraShutter({
  label,
  holdLabel,
  films,
  canHoldToFilm,
  recording,
  disabled,
  timeShare,
  zoomPlace,
  zoomStepCount,
  onCapture,
  onRecordingChange,
  onZoomPlaceChange,
}: CameraShutterProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [isPressed, setIsPressed] = useState(false)
  const [isFilmingByHold, setIsFilmingByHold] = useState(false)
  const press = useRef<ShutterPress | null>(null)

  const pressing = useMovingShare(isPressed)
  const stopping = useMovingShare(recording)
  const redness = useMovingShare(films || recording)

  const startByHold = useEffectEvent(function startByHold() {
    setIsFilmingByHold(true)
    onRecordingChange(true)
  })

  const canStartFilming = canHoldToFilm && recording == false
  const mayBecomeHold = isPressed && canStartFilming && disabled == false

  useEffect(
    function filmAfterHolding() {
      if (mayBecomeHold == false) {
        return
      }

      const holdTimer = setTimeout(startByHold, HOLD_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(holdTimer)
      }
    },
    [mayBecomeHold],
  )

  function pressOnce() {
    if (disabled) {
      return
    }

    if (recording) {
      onRecordingChange(false)
      return
    }

    if (films) {
      onRecordingChange(true)
      return
    }

    onCapture()
  }

  function forgetPress() {
    press.current = null
    setIsPressed(false)
    setIsFilmingByHold(false)
  }

  function startPress(event: GestureResponderEvent) {
    press.current = { pageY: event.nativeEvent.pageY, zoomPlace }
    setIsPressed(true)

    return KEEP_FINGER
  }

  function slideForZoom(event: GestureResponderEvent) {
    if (press.current == null || isFilmingByHold == false) {
      return
    }

    const nextPlace = slideWhileFilming({
      startPlace: press.current.zoomPlace,
      movedUp: press.current.pageY - event.nativeEvent.pageY,
      stepCount: zoomStepCount,
    })

    if (nextPlace != zoomPlace) {
      onZoomPlaceChange(nextPlace)
    }
  }

  function endPress() {
    const wasFilmingByHold = isFilmingByHold

    forgetPress()

    if (wasFilmingByHold) {
      onRecordingChange(false)
      return
    }

    pressOnce()
  }

  function losePress() {
    if (isFilmingByHold) {
      onRecordingChange(false)
    }

    forgetPress()
  }

  function canTakeTouch() {
    return disabled == false
  }

  // A page that scrolls may take a short press, but never a film in the making.
  function mayLoseTouch() {
    return Platform.OS != 'web' && isFilmingByHold == false
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    event.preventDefault()

    if (repeat != true) {
      pressOnce()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      pressOnce()
    }
  }

  function handleAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'longpress' && canHoldToFilm) {
      onRecordingChange(recording == false)
      return
    }

    pressOnce()
  }

  const webClicks = { onClick: handleWebClick }
  const actions = [{ name: 'activate', label }]

  if (canHoldToFilm && recording == false) {
    actions.push({ name: 'longpress', label: holdLabel })
  }

  const pressScale = pressing.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.9],
  })
  const discSide = stopping.interpolate({
    inputRange: [0, 1],
    outputRange: [DISC_SIDE, STOP_SIDE],
  })
  const discRadius = stopping.interpolate({
    inputRange: [0, 1],
    outputRange: [DISC_SIDE / 2, STOP_RADIUS],
  })

  return (
    <View
      accessibilityActions={actions}
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      accessible={true}
      onAccessibilityAction={handleAction}
      onKeyDown={handleKeyDown}
      onResponderGrant={startPress}
      onResponderMove={slideForZoom}
      onResponderRelease={endPress}
      onResponderTerminate={losePress}
      onResponderTerminationRequest={mayLoseTouch}
      onStartShouldSetResponder={canTakeTouch}
      style={[styles.shutter, disabled && styles.disabled]}
      tabIndex={0}
      {...(Platform.OS == 'web' && webClicks)}
    >
      <Svg
        height={SHUTTER_SIDE}
        style={styles.ring}
        viewBox={`0 0 ${SHUTTER_SIDE} ${SHUTTER_SIDE}`}
        width={SHUTTER_SIDE}
      >
        <Circle
          cx={SHUTTER_SIDE / 2}
          cy={SHUTTER_SIDE / 2}
          fill="none"
          r={RING_RADIUS}
          stroke={design.viewerInk}
          strokeOpacity={pickRingOpacity(timeShare)}
          strokeWidth={RING_WIDTH}
        />
        {timeShare > 0 && (
          <Circle
            cx={SHUTTER_SIDE / 2}
            cy={SHUTTER_SIDE / 2}
            fill="none"
            r={RING_RADIUS}
            stroke={design.viewerInk}
            strokeDasharray={[RING_LENGTH * timeShare, RING_LENGTH]}
            strokeLinecap="round"
            strokeWidth={RING_WIDTH}
            transform={`rotate(-90 ${SHUTTER_SIDE / 2} ${SHUTTER_SIDE / 2})`}
          />
        )}
      </Svg>

      <Animated.View
        style={[
          styles.disc,
          {
            width: discSide,
            height: discSide,
            borderRadius: discRadius,
            transform: [{ scale: pressScale }],
          },
        ]}
      >
        <Animated.View style={[styles.redDisc, { opacity: redness }]} />
      </Animated.View>
    </View>
  )
}

const HOLD_MILLISECONDS = 320
const MORPH_MILLISECONDS = 200
const RING_WIDTH = 4
const RING_RADIUS = SHUTTER_SIDE / 2 - RING_WIDTH / 2
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const DISC_SIDE = 60
const STOP_SIDE = 30
const STOP_RADIUS = 8

function pickRingOpacity(timeShare: number): number {
  if (timeShare > 0) {
    return 0.35
  }

  return 1
}

function useMovingShare(isOn: boolean): Animated.Value {
  const timeScale = useTimeScale()
  const share = useAnimatedValue(Number(isOn))

  useEffect(
    function moveShare() {
      const move = Animated.timing(share, {
        toValue: Number(isOn),
        duration: MORPH_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        // The disc changes its size and corners, which only JavaScript can move.
        useNativeDriver: false,
      })

      move.start()
    },
    [isOn, share, timeScale],
  )

  return share
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shutter: {
      outlineColor: design.viewerInk,
      width: SHUTTER_SIDE,
      height: SHUTTER_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SHUTTER_SIDE / 2,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    ring: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    disc: {
      overflow: 'hidden',
      backgroundColor: design.viewerInk,
    },
    redDisc: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)
