import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type PointerEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { canUseNativeDriver } from './native-driver'
import {
  keepRatingInRange,
  type RatingStep,
  readKeyedRating,
  readStarFill,
  readTouchedRating,
  STAR_INDEXES,
} from './rating-stars-rules'
import { RatingStar } from './rating-stars-star'
import { useReducedMotion } from './use-reduced-motion'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface RatingInputProps {
  rating: number
  onRate: (rating: number) => void
  step: RatingStep
  label: string
  describeValue: (rating: number) => string
  color: string
  starSide: number
  starGap: number
  disabled: boolean
  isRightToLeft: boolean
}

interface RatingSlide {
  startX: number
  startPageX: number
  hasMoved: boolean
}

interface SwellingStarProps {
  color: string
  fill: number
  side: number
  isRightToLeft: boolean
  isUnderFinger: boolean
}

// While a finger slides the stars only show where it is. The rating changes
// when it lets go, so a finger that goes on to scroll the page changes nothing.
export function RatingInput({
  rating,
  onRate,
  step,
  label,
  describeValue,
  color,
  starSide,
  starGap,
  disabled,
  isRightToLeft,
}: RatingInputProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const slide = useRef<RatingSlide | null>(null)
  const [slidRating, setSlidRating] = useState<number | null>(null)
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)

  const shownRating = slidRating ?? hoveredRating ?? rating
  const starUnderFinger = pickStarUnderFinger(slidRating)

  function changeRating(nextRating: number) {
    if (disabled == false && nextRating != rating) {
      vibrate('tick')
      onRate(nextRating)
    }
  }

  function readRatingAt(touchedX: number) {
    return readTouchedRating({
      touchedX,
      starSide,
      starGap,
      step,
      isRightToLeft,
    })
  }

  function canTouch() {
    return disabled == false
  }

  function startSlide(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent

    slide.current = { startX: locationX, startPageX: pageX, hasMoved: false }
    setHoveredRating(null)
    setSlidRating(readRatingAt(locationX))
  }

  function readSlidRating(event: GestureResponderEvent) {
    if (slide.current == null) {
      return rating
    }

    const movedX = event.nativeEvent.pageX - slide.current.startPageX

    if (Math.abs(movedX) >= SHORTEST_SLIDE) {
      slide.current.hasMoved = true
    }

    return readRatingAt(slide.current.startX + movedX)
  }

  function followSlide(event: GestureResponderEvent) {
    setSlidRating(readSlidRating(event))
  }

  function finishSlide(event: GestureResponderEvent) {
    const lastRating = readSlidRating(event)
    const isTap = slide.current?.hasMoved == false

    forgetSlide()

    // A tap on the rating that is there already takes it back.
    if (isTap && lastRating == rating) {
      changeRating(0)
      return
    }

    changeRating(lastRating)
  }

  function forgetSlide() {
    slide.current = null
    setSlidRating(null)
  }

  // A list that scrolls may take the finger until it slides sideways.
  function canScrollingTakeOver() {
    return slide.current?.hasMoved != true
  }

  function followMouse(event: PointerEvent) {
    const { offsetX, pointerType } = event.nativeEvent

    if (disabled || pointerType != 'mouse' || slide.current != null) {
      return
    }

    setHoveredRating(readRatingAt(offsetX))
  }

  function forgetMouse() {
    setHoveredRating(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const keyedRating = readKeyedRating({
      key: event.nativeEvent.key,
      rating,
      step,
      isRightToLeft,
    })

    if (keyedRating == null) {
      return
    }

    event.preventDefault()
    setHoveredRating(null)
    changeRating(keyedRating)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeRating(keepRatingInRange(rating + step))
        return

      case 'decrement':
        changeRating(keepRatingInRange(rating - step))
    }
  }

  // The stars ignore touches, so a touch is measured from the control's edge.
  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={{
        min: 0,
        max: 5,
        now: rating,
        text: describeValue(rating),
      }}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onPointerLeave={forgetMouse}
      onPointerMove={followMouse}
      onResponderGrant={startSlide}
      onResponderMove={followSlide}
      onResponderRelease={finishSlide}
      onResponderTerminate={forgetSlide}
      onResponderTerminationRequest={canScrollingTakeOver}
      onStartShouldSetResponder={canTouch}
      style={[looks.row, { gap: starGap }, disabled && looks.disabled]}
      tabIndex={pickTabIndex(disabled)}
    >
      {STAR_INDEXES.map(function showStar(starIndex) {
        return (
          <SwellingStar
            color={color}
            fill={readStarFill(shownRating, starIndex)}
            isRightToLeft={isRightToLeft}
            isUnderFinger={starIndex == starUnderFinger}
            key={starIndex}
            side={starSide}
          />
        )
      })}
    </View>
  )
}

function SwellingStar({
  color,
  fill,
  side,
  isRightToLeft,
  isUnderFinger,
}: SwellingStarProps) {
  const isMotionReduced = useReducedMotion()
  const [scale] = useState(function createScale() {
    return new Animated.Value(1)
  })

  useEffect(
    function swellUnderFinger() {
      if (isMotionReduced) {
        scale.setValue(1)
        return
      }

      const swelling = Animated.spring(scale, {
        toValue: pickStarScale(isUnderFinger),
        speed: 40,
        bounciness: 10,
        useNativeDriver: canUseNativeDriver(),
      })

      swelling.start()
    },
    [isMotionReduced, isUnderFinger, scale],
  )

  return (
    <Animated.View pointerEvents="none" style={{ transform: [{ scale }] }}>
      <RatingStar
        color={color}
        fill={fill}
        isRightToLeft={isRightToLeft}
        side={side}
      />
    </Animated.View>
  )
}

const SHORTEST_SLIDE = 6
const RESTING_SCALE = 1
const FINGER_SCALE = 1.25

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function pickStarScale(isUnderFinger: boolean) {
  if (isUnderFinger) {
    return FINGER_SCALE
  }

  return RESTING_SCALE
}

function pickStarUnderFinger(slidRating: number | null): number | null {
  if (slidRating == null) {
    return null
  }

  return Math.ceil(slidRating) - 1
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
