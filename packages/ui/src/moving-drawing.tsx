import type { ComponentProps } from 'react'
import { Animated } from 'react-native'
import { Circle, Path } from 'react-native-svg'

interface AnimatedMark {
  collapsable?: boolean
}

// On the web Animated gives every part `collapsable`, a word that only phones
// know. A part of a drawing hands it on to the browser, which then warns.
function PlainPath({
  collapsable,
  ...pathProps
}: ComponentProps<typeof Path> & AnimatedMark) {
  return <Path {...pathProps} />
}

function PlainCircle({
  collapsable,
  ...circleProps
}: ComponentProps<typeof Circle> & AnimatedMark) {
  return <Circle {...circleProps} />
}

export const MovingPath = Animated.createAnimatedComponent(PlainPath)
export const MovingCircle = Animated.createAnimatedComponent(PlainCircle)
