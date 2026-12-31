// How a slider works. How it looks is in slider.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { neverScrolls, scrollsUpAndDown } from '../../device/web-touches'
import { useSpokenLabel } from '../../fields/field/words'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { useSliderDrag } from './drag'
import { SlidingRange, SlidingThumb } from './sliding'
import {
  listThumbSpots,
  readRangeEndPercent,
  readRangeStartPercent,
  readSliderThumbs,
  readThumbAfterAction,
  readThumbAfterKey,
  replaceThumb,
  type SliderOrientation,
} from './values'

// A slider with more than one thumb takes a name for each of them.
type SliderLabel = string | readonly string[]

export interface SliderProps {
  // What a screen reader says. In a Field, its label is said by itself.
  label?: SliderLabel
  describeValue?: (value: number) => string
  // One number for each thumb.
  value?: readonly number[]
  defaultValue?: readonly number[]
  onValueChange?: (nextThumbs: readonly number[]) => void
  min?: number
  max?: number
  step?: number
  orientation?: SliderOrientation
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SliderRootProps extends SliderProps {
  rootStyle: StyleProp<ViewStyle>
  entranceStyle: StyleProp<ViewStyle>
  thumbSize: number
  trackThickness: number
  children: ReactNode
}

interface SliderTrackProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface SliderPieceProps {
  style: StyleProp<ViewStyle>
}

interface SliderState {
  drag: ReturnType<typeof useSliderDrag>
  shownThumbs: readonly number[]
  label: SliderLabel | undefined
  describeValue: ((value: number) => string) | undefined
  min: number
  max: number
  step: number
  orientation: SliderOrientation
  disabled: boolean
  isRightToLeft: boolean
  thumbSize: number
}

interface SpokenThumb {
  thumb: number
  min: number
  max: number
  describeValue: ((value: number) => string) | undefined
}

const SharedSlider = createContext<SliderState | null>(null)

export function SliderRoot({
  label,
  describeValue,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  orientation = 'horizontal',
  disabled = false,
  style,
  entrance,
  rootStyle,
  entranceStyle,
  thumbSize,
  trackThickness,
  children,
}: SliderRootProps) {
  function createOwnThumbs(): readonly number[] {
    const passedDefault = defaultValue ?? null
    const startingThumbs = readSliderThumbs(null, passedDefault, min, max)

    return startingThumbs.slice()
  }

  const isRightToLeft = useRightToLeft()
  const fieldLabel = useSpokenLabel(undefined)
  const [ownThumbs, setOwnThumbs] = useState(createOwnThumbs)
  const shownThumbs = value ?? ownThumbs

  const drag = useSliderDrag({
    isRightToLeft,
    shownThumbs,
    min,
    max,
    step,
    orientation,
    disabled,
    isControlled: value != null,
    onValueChange: onValueChange ?? null,
    keepOwnThumbs: setOwnThumbs,
    trackThickness,
  })

  const slider = {
    drag,
    shownThumbs,
    label: label ?? fieldLabel,
    describeValue,
    min,
    max,
    step,
    orientation,
    disabled,
    isRightToLeft,
    thumbSize,
  }

  let fingerStyle = scrollsUpAndDown

  if (orientation == 'vertical') {
    fingerStyle = neverScrolls
  }

  // Children ignore touches so the location stays on this root.
  return (
    <Entrance preset={entrance} style={entranceStyle}>
      <BackSwipeHold disabled={disabled}>
        <View hitSlop={thumbSize / 2} {...drag.frameTouches}>
          <View
            hitSlop={thumbSize / 2}
            {...drag.pictureTouches}
            onLayout={drag.rememberLayout}
            style={[rootStyle, fingerStyle, style]}
          >
            <SharedSlider value={slider}>{children}</SharedSlider>
          </View>
        </View>
      </BackSwipeHold>
    </Entrance>
  )
}

// Gives way when the finger goes past an end.
export function SliderTrack({ style, children }: SliderTrackProps) {
  const { drag } = useSlider()

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        drag.trackLength != null && { transform: drag.stretch.placeTrack() },
      ]}
    >
      {children}
    </Animated.View>
  )
}

// From the start, or between the lowest and the highest thumb.
export function SliderRange({ style }: SliderPieceProps) {
  const { drag, shownThumbs, min, max, orientation, thumbSize } = useSlider()
  const startPercent = readRangeStartPercent(shownThumbs, min, max)
  const endPercent = readRangeEndPercent(shownThumbs, min, max)

  if (drag.trackLength == null) {
    const place = placeRange(startPercent, endPercent, orientation)

    return <View style={[style, place]} />
  }

  return (
    <SlidingRange
      endPercent={endPercent}
      isHeld={drag.heldThumbIndex != null}
      key={drag.trackLength}
      orientation={orientation}
      startPercent={startPercent}
      style={style}
      thumbSize={thumbSize}
      trackLength={drag.trackLength}
    />
  )
}

export function SliderThumbs({ style }: SliderPieceProps) {
  const slider = useSlider()
  const { drag, shownThumbs, min, max, step, orientation, disabled } = slider
  const thumbSpots = listThumbSpots(shownThumbs, min, max)

  function showThumb(spot: (typeof thumbSpots)[number], thumbPlace: number) {
    function changeThumb(nextThumb: number) {
      if (disabled || nextThumb == spot.thumb) {
        return
      }

      const nextThumbs = replaceThumb(shownThumbs, thumbPlace, nextThumb)

      if (nextThumbs[thumbPlace] == spot.thumb) {
        return
      }

      drag.publishThumbs(nextThumbs)
    }

    function handleKeyDown(event: KeyDownEvent) {
      const nextThumb = readThumbAfterKey({
        key: event.nativeEvent.key,
        thumb: spot.thumb,
        isRightToLeft: slider.isRightToLeft,
        min,
        max,
        step,
      })

      if (nextThumb == null) {
        return
      }

      // These keys would also scroll the page.
      event.preventDefault()
      changeThumb(nextThumb)
    }

    function handleAccessibilityAction(event: AccessibilityActionEvent) {
      const nextThumb = readThumbAfterAction({
        action: event.nativeEvent.actionName,
        thumb: spot.thumb,
        min,
        max,
        step,
      })

      changeThumb(nextThumb)
    }

    const place = placeThumb(spot.percent, orientation, slider.thumbSize)

    const thumb = {
      accessibilityActions: ADJUST_ACTIONS,
      accessibilityLabel: readThumbName(slider.label, thumbPlace),
      accessibilityRole: 'adjustable',
      'aria-disabled': disabled,
      ...describeThumb({
        thumb: spot.thumb,
        min,
        max,
        describeValue: slider.describeValue,
      }),
      accessible: true,
      onAccessibilityAction: handleAccessibilityAction,
      onKeyDown: handleKeyDown,
      pointerEvents: 'none',
      tabIndex: pickTabIndex(disabled),
      style: [style, place],
    } satisfies ViewProps

    if (drag.trackLength == null) {
      return <View key={spot.spotKey} {...thumb} />
    }

    // Another track length is a new place, not a way to travel.
    return (
      <SlidingThumb
        {...thumb}
        isHeld={thumbPlace == drag.heldThumbIndex}
        key={`${spot.spotKey}-${drag.trackLength}`}
        orientation={orientation}
        percent={spot.percent}
        stretchMove={drag.stretch.placeThumb(spot.percent)}
        thumbSize={slider.thumbSize}
        trackLength={drag.trackLength}
      />
    )
  }

  return thumbSpots.map(showThumb)
}

function useSlider(): SliderState {
  const slider = useContext(SharedSlider)

  if (slider == null) {
    throw new Error('A part of a slider only works inside SliderRoot.')
  }

  return slider
}

function readThumbName(
  label: SliderLabel | undefined,
  thumbPlace: number,
): string | undefined {
  if (label == null || typeof label == 'string') {
    return label
  }

  return label[thumbPlace]
}

// A phone takes only whole numbers here, so a fraction is said as words.
function describeThumb({ thumb, min, max, describeValue }: SpokenThumb) {
  const text = describeValue?.(thumb)
  const numbers = {
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuenow': thumb,
  }

  if (Platform.OS == 'web') {
    return { ...numbers, 'aria-valuetext': text }
  }

  if (text != null) {
    return { 'aria-valuetext': text }
  }

  if ([thumb, min, max].every(Number.isInteger)) {
    return numbers
  }

  return { 'aria-valuetext': String(Number(thumb.toFixed(4))) }
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

// The margin stands here and not in the style sheet: React Native Web may name
// the class of a marginStart differently on the server than in the browser.
function placeThumb(
  percent: number,
  orientation: SliderOrientation,
  thumbSize: number,
): ViewStyle {
  const along = `${percent}%` as const
  const backToMiddle = -thumbSize / 2

  switch (orientation) {
    case 'horizontal':
      return { start: along, marginStart: backToMiddle }

    case 'vertical':
      return { bottom: along, marginBottom: backToMiddle }
  }
}

function placeRange(
  startPercent: number,
  endPercent: number,
  orientation: SliderOrientation,
): ViewStyle {
  const start = `${startPercent}%` as const
  const span = `${endPercent - startPercent}%` as const

  switch (orientation) {
    case 'horizontal':
      return { start, width: span }

    case 'vertical':
      return { bottom: start, height: span }
  }
}
