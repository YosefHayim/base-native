import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { Text } from '../../words-and-labels/text/text'
import type { CameraZoomStep } from './zoom'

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
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const drag = useRef<ZoomDrag | null>(null)
  const [isHeld, setIsHeld] = useState(false)
  const timeScale = useTimeScale()
  const thumbShift = useAnimatedValue(readThumbShift(place, isRightToLeft))

  const lastPlace = steps.length - 1
  const nearestPlace = Math.round(place)

  useEffect(
    function moveThumb() {
      let milliseconds = THUMB_MILLISECONDS * timeScale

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
    [isHeld, isRightToLeft, place, thumbShift, timeScale],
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

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: startDrag,
    onMove: followFinger,
    onEnd: chooseOrLetGo,
    onLose: letGo,
  })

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
      <View key={step.label} pointerEvents="none" style={styles.step}>
        <Text
          style={[styles.words, index == nearestPlace && styles.chosenWords]}
        >
          {step.label}
        </Text>
      </View>
    )
  }

  return (
    <BackSwipeHold disabled={disabled}>
      <View {...frameTouches}>
        <View
          {...pictureTouches}
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          accessible={true}
          aria-valuemax={lastPlace}
          aria-valuemin={0}
          aria-valuenow={nearestPlace}
          aria-valuetext={steps[nearestPlace]?.label}
          onAccessibilityAction={handleAction}
          onKeyDown={handleKeyDown}
          role="slider"
          style={styles.bar}
          tabIndex={0}
        >
          <Animated.View
            pointerEvents="none"
            style={[styles.thumb, { transform: [{ translateX: thumbShift }] }]}
          />
          {steps.map(renderStep)}
        </View>
      </View>
    </BackSwipeHold>
  )
}

const STEP_WIDTH = 44
const STEP_HEIGHT = 36
const BAR_PADDING = 4
const SMALLEST_MOVE = 5
const THUMB_MILLISECONDS = 200

function readThumbShift(place: number, isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return -place * STEP_WIDTH
  }

  return place * STEP_WIDTH
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      outlineColor: design.viewerInk,
      // As wide as its steps. The row that holds off the iPhone's back swipe
      // would be as wide as the screen around a bar that stretches.
      alignSelf: 'center',
      flexDirection: 'row',
      padding: BAR_PADDING,
      borderRadius: STEP_HEIGHT / 2 + BAR_PADDING,
      backgroundColor: design.viewerControl,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    thumb: {
      position: 'absolute',
      top: BAR_PADDING,
      start: BAR_PADDING,
      width: STEP_WIDTH,
      height: STEP_HEIGHT,
      borderRadius: STEP_HEIGHT / 2,
      backgroundColor: design.viewerControlPressed,
    },
    step: {
      width: STEP_WIDTH,
      height: STEP_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    words: {
      color: design.viewerInk,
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

  return styles
}

prepareStyles(createStyles)
