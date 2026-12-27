import type { ReactNode } from 'react'
import { Animated, StyleSheet } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import {
  describeSeating,
  type PictureJourney,
  type PicturePlace,
} from './page-header-seats'
import { useReducedMotion } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'

interface PageHeaderPictureProps {
  picture: ReactNode
  // Where it stands in the page.
  place: PicturePlace
  journey: PictureJourney
  scrolledDown: Animated.Value
}

// One picture all the way: it shrinks from its place in the page into the bar
// and grows back. It only moves and scales, which a phone does without drawing.
export function PageHeaderPicture({
  picture,
  place,
  journey,
  scrolledDown,
}: PageHeaderPictureProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const { distance, smallestScale, moveDown } = journey

  let moveSideways = journey.moveTowardsEnd
  let transformOrigin = 'left top'

  if (isRightToLeft) {
    moveSideways = -moveSideways
    transformOrigin = 'right top'
  }

  function pickMovement() {
    if (isMotionReduced) {
      return {
        opacity: scrolledDown.interpolate({
          inputRange: describeSeating(distance),
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }),
        transform: [
          { translateY: moveDown },
          { translateX: moveSideways },
          { scale: smallestScale },
        ],
      }
    }

    // Pulled down past its top, the page takes the picture along.
    const translateY = scrolledDown.interpolate({
      inputRange: [-distance, 0, distance],
      outputRange: [distance, 0, moveDown],
      extrapolateRight: 'clamp',
    })
    // Sideways it is done early, so it never covers the way back.
    const translateX = scrolledDown.interpolate({
      inputRange: [0, distance / 2],
      outputRange: [0, moveSideways],
      extrapolate: 'clamp',
    })
    const scale = scrolledDown.interpolate({
      inputRange: [0, distance],
      outputRange: [1, smallestScale],
      extrapolate: 'clamp',
    })

    return { transform: [{ translateY }, { translateX }, { scale }] }
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[looks.picture, place, { transformOrigin }, pickMovement()]}
    >
      {picture}
    </Animated.View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    picture: {
      position: 'absolute',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
