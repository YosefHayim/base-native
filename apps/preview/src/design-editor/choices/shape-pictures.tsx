import { Animated, StyleSheet, View } from 'react-native'
import type { Corners, Density, Design, Shadows } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import { docsColors } from '@/docs/theme/docs-colors'

import type { PaintedPictureProps, PictureMoment } from './choice-tile'
import { useReplay } from './use-replay'

interface CornersPictureProps extends PaintedPictureProps {
  corners: Corners
}

interface DensityPictureProps extends PaintedPictureProps {
  density: Density
}

interface ShadowsPictureProps extends PictureMoment {
  shadows: Shadows
}

const cornerRadius: Record<Corners, number> = { square: 0, soft: 6, round: 12 }
const radiusBefore: Record<Corners, number> = { square: 12, soft: 0, round: 0 }

// A button that grows into its corners.
export function CornersPicture({
  corners,
  paint,
  playCount,
}: CornersPictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 600)
  const borderRadius = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [radiusBefore[corners], cornerRadius[corners]],
  })

  return (
    <Animated.View
      style={[styles.button, { backgroundColor: paint, borderRadius }]}
    />
  )
}

const rowDistance: Record<Density, number> = {
  compact: 5,
  regular: 7.5,
  roomy: 10,
}
const distanceBefore: Record<Density, number> = {
  compact: 7.5,
  regular: 5,
  roomy: 7.5,
}
// Above the middle, in the middle, and below it.
const rowPlaces = [-1, 0, 1]

// Three rows of a list that move to their distance.
export function DensityPicture({
  density,
  paint,
  playCount,
}: DensityPictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 600)
  const distance = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [distanceBefore[density], rowDistance[density]],
  })

  return (
    <View style={styles.list}>
      {rowPlaces.map(function showRow(place) {
        const translateY = Animated.multiply(distance, place)

        return (
          <Animated.View
            key={place}
            style={[styles.row, { transform: [{ translateY }] }]}
          >
            <View style={[styles.dot, { backgroundColor: paint }]} />
            <View style={styles.line} />
          </Animated.View>
        )
      })}
    </View>
  )
}

const cardShadow: Record<Shadows, string | undefined> = {
  none: undefined,
  soft: '0px 2px 5px rgba(0, 0, 0, 0.18)',
  deep: '0px 7px 12px rgba(0, 0, 0, 0.38)',
}
const cardLift: Record<Shadows, number> = { none: 0, soft: -2, deep: -4 }

// A card that lifts off the page as far as its shadow says.
export function ShadowsPicture({ shadows, playCount }: ShadowsPictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 700)
  const translateY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [2, cardLift[shadows], 0],
  })

  return (
    <Animated.View
      style={[
        styles.card,
        { boxShadow: cardShadow[shadows], transform: [{ translateY }] },
      ]}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      width: 38,
      height: 22,
    },
    list: {
      width: 30,
      height: 24,
      justifyContent: 'center',
    },
    row: {
      position: 'absolute',
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 2,
    },
    line: {
      flex: 1,
      height: 2.5,
      borderRadius: 2,
      backgroundColor: design.foreground,
    },
    card: {
      width: 34,
      height: 20,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 5,
      backgroundColor: docsColors.surface,
    },
  })

  return styles
}

prepareStyles(createStyles)
