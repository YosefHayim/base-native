import { useId } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'

import { pickPhoneDirection } from './moving-number'
import type { CardBox } from './tilt-card-lean'

interface CardLightProps {
  box: Pick<CardBox, 'width' | 'height'>
  across: Animated.Value
  down: Animated.Value
  strength: Animated.Value
}

// White falls where the finger is and the far side goes into the shade, so the
// light shows on a white card and on a black one.
export function CardLight({ box, across, down, strength }: CardLightProps) {
  const paintId = `tilt-light-${useId().replaceAll(':', '')}`
  const { width, height } = box

  // From a corner it still reaches the one across.
  const reach = Math.hypot(width, height)

  const translateX = across.interpolate({
    inputRange: [-1, 1],
    outputRange: [-reach, width - reach],
  })

  const translateY = down.interpolate({
    inputRange: [-1, 1],
    outputRange: [-reach, height - reach],
  })

  const lightPlace = {
    width: reach * 2,
    opacity: strength,
    transform: [{ translateX }, { translateY }],
  }

  return (
    <View
      aria-hidden
      dir="ltr"
      pointerEvents="none"
      style={[styles.layer, FROM_THE_LEFT]}
    >
      <Animated.View style={lightPlace}>
        <Svg height={reach * 2} width={reach * 2}>
          <Defs>
            <RadialGradient cx="50%" cy="50%" id={paintId} r="50%">
              <Stop offset="0" stopColor={LIGHT} stopOpacity={0.34} />
              <Stop offset="0.2" stopColor={LIGHT} stopOpacity={0.14} />
              <Stop offset="0.4" stopColor={LIGHT} stopOpacity={0} />
              <Stop offset="0.4" stopColor={SHADE} stopOpacity={0} />
              <Stop offset="1" stopColor={SHADE} stopOpacity={0.12} />
            </RadialGradient>
          </Defs>
          <Circle cx={reach} cy={reach} fill={`url(#${paintId})`} r={reach} />
        </Svg>
      </Animated.View>
    </View>
  )
}

// A finger is measured from the left in every language.
const FROM_THE_LEFT = pickPhoneDirection('ltr')

// Light and shade are the same in every design. The card under them isn't.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
})
