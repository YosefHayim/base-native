import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type PointerEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import {
  keepRatingInRange,
  type RatingStep,
  readKeyedRating,
  readStarFill,
  readTouchedRating,
  STAR_INDEXES,
} from './rules'
import { type GivenRating, SwellingStar } from './swelling-star'

interface RatingInputProps {
  rating: number
  onRate: (rating: number) => void
  step: RatingStep
  label: string
  describeValue: (rating: number) => string
  color: string
  edgeColor: string
  starSide: number
  starGap: number
  disabled: boolean
  isRightToLeft: boolean
  style: StyleProp<ViewStyle>
}

interface RatingSlide {
  startX: number
  startPageX: number
  hasMoved: boolean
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
  edgeColor,
  starSide,
  starGap,
  disabled,
  isRightToLeft,
  style,
}: RatingInputProps) {
  const vibrate = useVibration()
  const slide = useRef<RatingSlide | null>(null)
  const [slidRating, setSlidRating] = useState<number | null>(null)
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)
  const [givenRating, setGivenRating] = useState<GivenRating | null>(null)

  const shownRating = slidRating ?? hoveredRating ?? rating
  const starUnderFinger = pickStarUnderFinger(slidRating ?? hoveredRating)

  function changeRating(nextRating: number) {
    if (disabled == false && nextRating != rating) {
      vibrate('tick')
      setGivenRating({ rating: nextRating })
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

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTouch,
    onStart: startSlide,
    onMove: followSlide,
    onEnd: finishSlide,
    onLose: forgetSlide,
  })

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
    <BackSwipeHold disabled={disabled}>
      <View {...frameTouches}>
        <View
          {...pictureTouches}
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          aria-disabled={disabled}
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={rating}
          aria-valuetext={describeValue(rating)}
          accessible={true}
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onPointerLeave={forgetMouse}
          onPointerMove={followMouse}
          style={[styles.row, { gap: starGap }, style]}
          tabIndex={pickTabIndex(disabled)}
        >
          {STAR_INDEXES.map(function showStar(starIndex) {
            return (
              <SwellingStar
                color={color}
                edgeColor={edgeColor}
                fill={readStarFill(shownRating, starIndex)}
                givenRating={givenRating}
                isRightToLeft={isRightToLeft}
                isUnderFinger={starIndex == starUnderFinger}
                key={starIndex}
                side={starSide}
                starIndex={starIndex}
              />
            )
          })}
        </View>
      </View>
    </BackSwipeHold>
  )
}

const SHORTEST_SLIDE = 6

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

const styles = StyleSheet.create({
  row: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    cursor: 'pointer',
    ...scrollsUpAndDown,
    userSelect: 'none',
  },
})
