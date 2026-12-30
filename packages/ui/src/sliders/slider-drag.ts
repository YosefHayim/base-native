// The drag of a slider: which thumb the finger moves, and the give at the ends.
import { type RefObject, useLayoutEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type ViewInstance,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import { readFingerOnControl } from '../device/back-swipe-holder'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useSliderStretch } from './slider-stretch'
import {
  readDragPulledPast,
  readThumbDrag,
  readTrackLength,
  type SliderOrientation,
  type SliderPointer,
  type TrackLayout,
} from './slider-values'

interface SliderDrag {
  isRightToLeft: boolean
  shownThumbs: readonly number[]
  min: number
  max: number
  step: number
  orientation: SliderOrientation
  disabled: boolean
  isControlled: boolean
  onValueChange: ((nextThumbs: readonly number[]) => void) | null
  keepOwnThumbs: (nextThumbs: readonly number[]) => void
  trackThickness: number
  // The view that takes the finger, to know where on it the finger is.
  controlRef: RefObject<ViewInstance | null>
}

interface SliderSession
  extends Omit<SliderDrag, 'trackThickness' | 'controlRef'> {
  // Nothing happens past an end of the classic slider.
  reachPastEnd: ((pulledPast: number) => void) | null
}

export function useSliderDrag({
  isRightToLeft,
  shownThumbs,
  min,
  max,
  step,
  orientation,
  disabled,
  isControlled,
  onValueChange,
  keepOwnThumbs,
  trackThickness,
  controlRef,
}: SliderDrag) {
  const layoutRef = useRef<TrackLayout | null>(null)
  const draggedThumbIndex = useRef<number | null>(null)
  const session = useRef<SliderSession | null>(null)
  const hasTickedAtEnd = useRef(false)

  const selectionMotion = useSelectionMotion()
  // Stays unknown for the classic slider, whose thumb jumps under the finger.
  const [trackLength, setTrackLength] = useState<number | null>(null)
  const [heldThumbIndex, setHeldThumbIndex] = useState<number | null>(null)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const stretch = useSliderStretch({
    orientation,
    isRightToLeft,
    trackLength: trackLength ?? 0,
    thickness: trackThickness,
  })

  const springBack = stretch.letGo

  // One tick for each drag, then only the drawing follows the finger.
  function reachPastEnd(pulledPast: number) {
    if (pulledPast != 0 && hasTickedAtEnd.current == false) {
      hasTickedAtEnd.current = true
      vibrate('tick')
    }

    if (isMotionReduced == false) {
      stretch.pull(pulledPast)
    }
  }
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(
    function connectSliderPan() {
      function claimDrag() {
        const sliderSession = session.current

        if (sliderSession == null) {
          return false
        }

        if (sliderSession.disabled) {
          return false
        }

        return true
      }

      function applyThumbDrag(
        trackLayout: TrackLayout,
        pointer: SliderPointer,
      ) {
        const sliderSession = session.current

        if (sliderSession == null) {
          return
        }

        if (sliderSession.disabled) {
          return
        }

        const drag = {
          isRightToLeft: sliderSession.isRightToLeft,
          thumbs: sliderSession.shownThumbs,
          min: sliderSession.min,
          max: sliderSession.max,
          step: sliderSession.step,
          orientation: sliderSession.orientation,
          trackLayout,
          pointer,
          thumbIndex: draggedThumbIndex.current,
        }

        const dragged = readThumbDrag(drag)

        if (dragged == null) {
          return
        }

        const pulledPast = readDragPulledPast(drag, dragged.thumbIndex)

        sliderSession.reachPastEnd?.(pulledPast)
        draggedThumbIndex.current = dragged.thumbIndex
        setHeldThumbIndex(dragged.thumbIndex)
        sendThumbs(sliderSession, dragged.nextThumbs)
      }

      function placeThumb(event: GestureResponderEvent) {
        const trackLayout = layoutRef.current

        if (trackLayout == null) {
          return
        }

        readFingerOnControl(event, controlRef.current, function moveTo(finger) {
          applyThumbDrag(trackLayout, finger)
        })
      }

      function placeThumbAtGrant(event: GestureResponderEvent) {
        draggedThumbIndex.current = null
        hasTickedAtEnd.current = false
        placeThumb(event)

        return true
      }

      function placeThumbAtMove(event: GestureResponderEvent) {
        placeThumb(event)

        return true
      }

      function keepThumbDrag() {
        return false
      }

      function letGoOfThumb() {
        setHeldThumbIndex(null)
        springBack()
      }

      setPan(
        PanResponder.create({
          onStartShouldSetPanResponder: claimDrag,
          onMoveShouldSetPanResponder: claimDrag,
          onPanResponderGrant: placeThumbAtGrant,
          onPanResponderMove: placeThumbAtMove,
          onPanResponderRelease: letGoOfThumb,
          onPanResponderTerminate: letGoOfThumb,
          onPanResponderTerminationRequest: keepThumbDrag,
        }),
      )
    },
    [springBack, controlRef],
  )

  let followPastEnd: SliderSession['reachPastEnd'] = null

  if (selectionMotion == 'liquid') {
    followPastEnd = reachPastEnd
  }

  useLayoutEffect(
    function rememberSliderSession() {
      session.current = {
        isRightToLeft,
        shownThumbs,
        min,
        max,
        step,
        orientation,
        disabled,
        isControlled,
        onValueChange,
        keepOwnThumbs,
        reachPastEnd: followPastEnd,
      }
    },
    [
      onValueChange,
      disabled,
      followPastEnd,
      isControlled,
      isRightToLeft,
      keepOwnThumbs,
      max,
      min,
      orientation,
      shownThumbs,
      step,
    ],
  )

  function rememberLayout(event: LayoutChangeEvent) {
    const trackLayout = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    }

    layoutRef.current = trackLayout

    if (selectionMotion == 'liquid') {
      setTrackLength(readTrackLength(trackLayout, orientation))
    }
  }

  // What a key or a screen reader changes goes the same way as a drag.
  function publishThumbs(nextThumbs: readonly number[]) {
    if (session.current == null) {
      return
    }

    sendThumbs(session.current, nextThumbs)
  }

  return {
    panHandlers: pan?.panHandlers,
    rememberLayout,
    trackLength,
    heldThumbIndex,
    stretch,
    publishThumbs,
  }
}

function sendThumbs(
  sliderSession: SliderSession,
  nextThumbs: readonly number[],
) {
  if (sliderSession.isControlled == false) {
    sliderSession.keepOwnThumbs(nextThumbs)
  }

  sliderSession.onValueChange?.(nextThumbs)
}
