import { Animated, StyleSheet, View } from 'react-native'
import type { Corners, Density, Design, Shadows } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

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

type CardShadows = Record<Shadows, string | undefined>

const cardShadow: Record<ThemeMode, CardShadows> = {
  light: {
    none: undefined,
    soft: '0px 2px 5px rgba(0, 0, 0, 0.18)',
    deep: '0px 7px 12px rgba(0, 0, 0, 0.38)',
  },
  dark: {
    none: undefined,
    soft: '0px 2px 5px rgba(0, 0, 0, 0.5)',
    deep: '0px 6px 10px rgba(0, 0, 0, 0.95)',
  },
}

// On a black page a shadow can't be seen, so everything is lighter there.
const DARK_PAGE_GROUND = '#5d5d68'
const DARK_PAGE_CARD = '#c4c4cc'
const DARK_PAGE_EDGE = '#d4d4d8'

const cardLift: Record<Shadows, number> = { none: 0, soft: -2, deep: -4 }

// A card that lifts off the page as far as its shadow says.
export function ShadowsPicture({ shadows, playCount }: ShadowsPictureProps) {
  const styles = useStyles(createStyles)
  const pageTheme = usePageTheme()
  const isPageDark = pageTheme == 'dark'
  const progress = useReplay(playCount, 700)
  const translateY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [2, cardLift[shadows], 0],
  })

  return (
    <View style={[styles.ground, isPageDark && styles.lighterGround]}>
      <Animated.View
        style={[
          styles.card,
          isPageDark && styles.lighterCard,
          {
            boxShadow: cardShadow[pageTheme][shadows],
            transform: [{ translateY }],
          },
        ]}
      />
    </View>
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
    ground: {
      width: 48,
      height: 26,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 7,
    },
    lighterGround: {
      backgroundColor: DARK_PAGE_GROUND,
    },
    // Smaller, so the shadow has room on the ground.
    lighterCard: {
      width: 32,
      height: 14,
      marginBottom: 4,
      borderColor: DARK_PAGE_EDGE,
      backgroundColor: DARK_PAGE_CARD,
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
