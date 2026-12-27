import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import type { CameraZoomStep } from './camera-capture-zoom'
import { useDirection } from './direction'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, which then leaves a drag that starts here to the control.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface CameraZoomBarProps {
  steps: readonly CameraZoomStep[]
  // Counts steps: 1.5 stands halfway from the second to the third.
  place: number
  label: string
  disabled: boolean
  onPlaceChange: (place: number) => void
}

interface ZoomDrag {
  pageX: number
  // From the edge of the bar.
  across: number
  place: number
  hasMoved: boolean
}

export function CameraZoomBar({
  steps,
  place,
  label,
  disabled,
  onPlaceChange,
}: CameraZoomBarProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const drag = useRef<ZoomDrag | null>(null)
  const [isHeld, setIsHeld] = useState(false)

  const isMotionReduced = useReducedMotion()
  const [thumbShift] = useState(function createShift() {
    return new Animated.Value(readThumbShift(place, isRightToLeft))
  })

  const lastPlace = steps.length - 1
  const nearestPlace = Math.round(place)

  useEffect(
    function moveThumb() {
      let milliseconds = pickMotionMilliseconds(
        isMotionReduced,
        THUMB_MILLISECONDS,
      )

      // Under a finger it has to be there at once.
      if (isHeld) {
        milliseconds = 0
      }

      const glide = Animated.timing(thumbShift, {
        toValue: readThumbShift(place, isRightToLeft),
        duration: milliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      glide.start()
    },
    [isHeld, isMotionReduced, isRightToLeft, place, thumbShift],
  )

  function changePlace(nextPlace: number) {
    const placeOnBar = Math.min(Math.max(nextPlace, 0), lastPlace)

    if (placeOnBar != place && disabled == false) {
      onPlaceChange(placeOnBar)
    }
  }

  function canTakeTouch() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      pageX: event.nativeEvent.pageX,
      across: event.nativeEvent.locationX,
      place,
      hasMoved: false,
    }
    setIsHeld(true)
  }

  function followFinger(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    let movedForward = event.nativeEvent.pageX - drag.current.pageX

    if (isRightToLeft) {
      movedForward = -movedForward
    }

    if (Math.abs(movedForward) > SMALLEST_MOVE) {
      drag.current.hasMoved = true
    }

    if (drag.current.hasMoved) {
      changePlace(drag.current.place + movedForward / STEP_WIDTH)
    }
  }

  function letGo() {
    drag.current = null
    setIsHeld(false)
  }

  function chooseOrLetGo() {
    if (drag.current?.hasMoved == false) {
      changePlace(readStepUnderFinger(drag.current.across))
    }

    letGo()
  }

  function readStepUnderFinger(across: number) {
    const step = Math.floor((across - BAR_PADDING) / STEP_WIDTH)

    if (isRightToLeft) {
      return lastPlace - step
    }

    return step
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'ArrowRight' || key == 'ArrowUp') {
      event.preventDefault()
      changePlace(Math.floor(place) + 1)
    }

    if (key == 'ArrowLeft' || key == 'ArrowDown') {
      event.preventDefault()
      changePlace(Math.ceil(place) - 1)
    }
  }

  function handleAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      changePlace(Math.floor(place) + 1)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      changePlace(Math.ceil(place) - 1)
    }
  }

  function renderStep(step: CameraZoomStep, index: number) {
    return (
      <View key={step.label} pointerEvents="none" style={looks.step}>
        <Text style={[looks.words, index == nearestPlace && looks.chosenWords]}>
          {step.label}
        </Text>
      </View>
    )
  }

  return (
    <View
      accessibilityActions={ZOOM_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessible={true}
      aria-valuemax={lastPlace}
      aria-valuemin={0}
      aria-valuenow={nearestPlace}
      aria-valuetext={steps[nearestPlace]?.label}
      onAccessibilityAction={handleAction}
      onKeyDown={handleKeyDown}
      onResponderGrant={startDrag}
      onResponderMove={followFinger}
      onResponderRelease={chooseOrLetGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={giveUpTouch}
      onStartShouldSetResponder={canTakeTouch}
      role="slider"
      style={looks.bar}
      tabIndex={0}
    >
      <Animated.View
        pointerEvents="none"
        style={[looks.thumb, { transform: [{ translateX: thumbShift }] }]}
      />
      {steps.map(renderStep)}
    </View>
  )
}

const STEP_WIDTH = 44
const STEP_HEIGHT = 36
const BAR_PADDING = 4
const SMALLEST_MOVE = 5
const THUMB_MILLISECONDS = 200
const ZOOM_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function readThumbShift(place: number, isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return -place * STEP_WIDTH
  }

  return place * STEP_WIDTH
}

function giveUpTouch() {
  return Platform.OS != 'web'
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    bar: {
      flexDirection: 'row',
      padding: BAR_PADDING,
      borderRadius: STEP_HEIGHT / 2 + BAR_PADDING,
      backgroundColor: theme.viewerControl,
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    thumb: {
      position: 'absolute',
      top: BAR_PADDING,
      start: BAR_PADDING,
      width: STEP_WIDTH,
      height: STEP_HEIGHT,
      borderRadius: STEP_HEIGHT / 2,
      backgroundColor: theme.viewerControlPressed,
    },
    step: {
      width: STEP_WIDTH,
      height: STEP_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    words: {
      color: theme.viewerInk,
      fontSize: 13,
      fontWeight: '500',
      opacity: 0.7,
      fontVariant: ['tabular-nums'],
    },
    chosenWords: {
      fontWeight: '700',
      opacity: 1,
    },
  })

  return looks
}

prepareLooks(describeLooks)
