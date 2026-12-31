import type { ReactNode } from 'react'
import { Animated, StyleSheet } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  describeSeating,
  type PictureJourney,
  type PicturePlace,
} from './seats'

interface PageHeaderPictureProps {
  picture: ReactNode
  // Where it stands in the page.
  place: PicturePlace
  journey: PictureJourney
  scrolledDown: Animated.Value
  // In a narrow bar it fades on the way and leaves its seat to the title.
  staysInBar: boolean
}

// One picture all the way: it shrinks from its place in the page into the bar
// and grows back. It only moves and scales, which a phone does without drawing.
export function PageHeaderPicture({
  picture,
  place,
  journey,
  scrolledDown,
  staysInBar,
}: PageHeaderPictureProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const { distance, smallestScale, moveDown } = journey
  let seatedOpacity = 0

  if (staysInBar) {
    seatedOpacity = 1
  }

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
          outputRange: [0, seatedOpacity],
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

    const opacity = scrolledDown.interpolate({
      inputRange: [distance / 2, distance],
      outputRange: [1, seatedOpacity],
      extrapolate: 'clamp',
    })

    return { opacity, transform: [{ translateY }, { translateX }, { scale }] }
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.picture, place, { transformOrigin }, pickMovement()]}
    >
      {picture}
    </Animated.View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picture: {
      position: 'absolute',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
