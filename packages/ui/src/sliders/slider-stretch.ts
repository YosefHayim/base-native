import { useState } from 'react'
import { Animated } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { LONGEST_STRETCH, readStretch, THINNING } from './slider-stretch-moves'

interface TrackStretch {
  orientation: 'horizontal' | 'vertical'
  isRightToLeft: boolean
  trackLength: number
  thickness: number
}

// The drawing of a slider that is pulled past an end. The value never moves.
export function useSliderStretch({
  orientation,
  isRightToLeft,
  trackLength,
  thickness,
}: TrackStretch) {
  // Above zero the maximum end is pulled, below zero the minimum end.
  const stretch = useAnimatedValue(0)

  function pull(pulledPast: number) {
    stretch.setValue(readStretch(pulledPast))
  }

  // The same function on every screen, so an effect can name it.
  const [letGo] = useState(function createLetGo() {
    return function springBack() {
      Animated.spring(stretch, {
        toValue: 0,
        bounciness: 10,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    }
  })

  // Where the maximum lies on the screen: up, left or right.
  let towardMaximum = 1

  if (orientation == 'vertical' || isRightToLeft) {
    towardMaximum = -1
  }

  const stops = [-LONGEST_STRETCH, 0, LONGEST_STRETCH]

  function move(outputRange: number[]) {
    return stretch.interpolate({ inputRange: stops, outputRange })
  }

  function writeMove(distance: Animated.AnimatedInterpolation<number>) {
    if (orientation == 'vertical') {
      return { translateY: distance }
    }

    return { translateX: distance }
  }

  // A thumb moves as far as the place of the track that it sits on.
  function placeThumb(percent: number) {
    const share = percent / 100
    const distance = move([
      -(1 - share) * LONGEST_STRETCH * towardMaximum,
      0,
      share * LONGEST_STRETCH * towardMaximum,
    ])

    return [writeMove(distance)]
  }

  function placeTrack() {
    let length = 1

    if (trackLength > 0) {
      length = 1 + LONGEST_STRETCH / trackLength
    }

    const longer = move([length, 1, length])
    const thinnest = 1 - THINNING / thickness
    const thinner = move([thinnest, 1, thinnest])

    const middle = move([
      (-LONGEST_STRETCH / 2) * towardMaximum,
      0,
      (LONGEST_STRETCH / 2) * towardMaximum,
    ])

    if (orientation == 'vertical') {
      return [writeMove(middle), { scaleY: longer }, { scaleX: thinner }]
    }

    return [writeMove(middle), { scaleX: longer }, { scaleY: thinner }]
  }

  return { pull, letGo, placeThumb, placeTrack }
}
