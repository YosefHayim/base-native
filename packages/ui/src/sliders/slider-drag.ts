// The drag of a slider: which thumb the finger moves, and the give at the ends.
import { useLayoutEffect, useRef, useState } from 'react'
import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native'

import { useVibration } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useSliderStretch } from './slider-stretch'
import {
  readDragPulledPast,
  readThumbDrag,
  readTrackLength,
  type SliderOrientation,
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
}

interface SliderSession extends Omit<SliderDrag, 'trackThickness'> {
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

  function claimDrag() {
    return session.current != null && session.current.disabled == false
  }

  function placeThumb(event: GestureResponderEvent) {
    const sliderSession = session.current
    const trackLayout = layoutRef.current

    if (sliderSession == null || trackLayout == null) {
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
      pointer: {
        across: event.nativeEvent.locationX,
        down: event.nativeEvent.locationY,
      },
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

  // Nothing moves yet: the finger may be on its way to scroll the page.
  function startDrag() {
    draggedThumbIndex.current = null
    hasTickedAtEnd.current = false
  }

  function letGoOfThumb() {
    setHeldThumbIndex(null)
    springBack()
  }

  function endDrag(event: GestureResponderEvent) {
    // A tap sets the value here. A drag has set it on its way.
    if (draggedThumbIndex.current == null) {
      placeThumb(event)
    }

    letGoOfThumb()
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    alsoGoesUpOrDown: orientation == 'vertical',
    canStart: claimDrag,
    onStart: startDrag,
    onMove: placeThumb,
    onEnd: endDrag,
    onLose: letGoOfThumb,
  })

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
    pictureTouches,
    frameTouches,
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
