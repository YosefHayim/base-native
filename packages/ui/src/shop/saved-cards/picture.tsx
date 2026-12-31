import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface SavedCardPictureProps {
  color: string | undefined
  isChosen: boolean
  isFaded: boolean
}

// The card in the color of the real one. The chosen one is lifted a little, as
// if it was already half out of the wallet.
export function SavedCardPicture({
  color,
  isChosen,
  isFaded,
}: SavedCardPictureProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const lift = useAnimatedValue(Number(isChosen))

  useEffect(
    function liftChosenCard() {
      const end = Number(isChosen)

      if (isMotionReduced) {
        lift.setValue(end)
        return
      }

      const lifting = Animated.spring(lift, {
        toValue: end,
        speed: 22,
        bounciness: 8,
        useNativeDriver: canUseNativeDriver(),
      })

      lifting.start()

      return function stopLifting() {
        lifting.stop()
      }
    },
    [isChosen, isMotionReduced, lift],
  )

  const translateY = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -2],
  })
  const rotate = lift.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-5deg'],
  })

  return (
    <View aria-hidden style={isFaded && styles.faded}>
      <Animated.View
        style={[
          styles.shadow,
          { backgroundColor: color ?? design.foreground },
          { opacity: lift, transform: [{ translateY }, { rotate }] },
        ]}
      />

      <Animated.View
        style={[
          styles.card,
          { backgroundColor: color ?? design.foreground },
          { transform: [{ translateY }, { rotate }] },
        ]}
      >
        <View style={styles.glow} />
        <View style={styles.chip} />
        <View style={styles.name} />
      </Animated.View>
    </View>
  )
}

export const PICTURE_WIDTH = 48
export const PICTURE_HEIGHT = 32

const GLOW_SIDE = 52
// The marks on a card are light, whatever color the bank chose.
const CARD_MARKS = '#ffffff'
const CHIP_COLOR = '#d9c08a'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      width: PICTURE_WIDTH,
      height: PICTURE_HEIGHT,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      borderRadius: Math.min(6, design.radiusMedium),
      borderCurve: 'continuous',
    },
    shadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: Math.min(6, design.radiusMedium),
      boxShadow: design.panelShadow,
    },
    glow: {
      position: 'absolute',
      top: -26,
      end: -20,
      width: GLOW_SIDE,
      height: GLOW_SIDE,
      borderRadius: GLOW_SIDE / 2,
      backgroundColor: CARD_MARKS,
      opacity: 0.14,
    },
    chip: {
      position: 'absolute',
      top: 10,
      start: 6,
      width: 9,
      height: 7,
      borderRadius: 2,
      backgroundColor: CHIP_COLOR,
    },
    name: {
      position: 'absolute',
      bottom: 6,
      start: 6,
      width: 20,
      height: 2,
      borderRadius: 1,
      backgroundColor: CARD_MARKS,
      opacity: 0.5,
    },
    faded: {
      opacity: 0.4,
    },
  })

  return styles
}

prepareStyles(createStyles)
