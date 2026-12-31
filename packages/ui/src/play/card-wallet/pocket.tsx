import { useId } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { AnimatedText } from '../../words-and-labels/text/text'
import { POCKET_HEIGHT } from './places'

export type CardWalletVariant = 'secondary' | 'primary'

interface CardWalletPocketProps {
  label: string
  putBackLabel: string
  variant: CardWalletVariant
  // 0 when the wallet is closed, 1 when a card is out.
  openness: Animated.Value
}

export function CardWalletPocket({
  label,
  putBackLabel,
  variant,
  openness,
}: CardWalletPocketProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const shadeId = useId()
  const colors = pickColors(variant, design)

  const closedOpacity = openness.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 0, 0],
  })

  const openOpacity = openness.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, 0, 1],
  })

  return (
    <View aria-hidden={true} pointerEvents="none" style={styles.place}>
      <View style={styles.shadowWindow}>
        <Svg
          height={SHADOW_WINDOW_HEIGHT}
          style={styles.drawing}
          width={DRAWN_WIDTH}
        >
          {SHADOW_WIDTHS.map(function drawShadow(shadowWidth) {
            return (
              <Path
                d={writeLipPath(SHADOW_ROOM)}
                fill="none"
                key={shadowWidth}
                stroke={SHADOW_COLOR}
                strokeOpacity={0.026}
                strokeWidth={shadowWidth}
              />
            )
          })}
        </Svg>
      </View>

      <View style={styles.pocket}>
        <Svg height={POCKET_HEIGHT} style={styles.drawing} width={DRAWN_WIDTH}>
          <Defs>
            <LinearGradient id={shadeId} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={SHADOW_COLOR} stopOpacity={0} />
              <Stop offset="1" stopColor={SHADOW_COLOR} stopOpacity={0.07} />
            </LinearGradient>
          </Defs>

          <Path d={writePocketPath()} fill={colors.pocket} />
          <Path d={writePocketPath()} fill={`url(#${shadeId})`} />
          <Path
            d={writeLipPath(0.5)}
            fill="none"
            stroke={LIGHT_COLOR}
            strokeOpacity={0.18}
          />
        </Svg>

        <Animated.View style={[styles.words, { opacity: closedOpacity }]}>
          <AnimatedText
            numberOfLines={1}
            style={[styles.label, { color: colors.ink }]}
          >
            {label}
          </AnimatedText>
        </Animated.View>

        <Animated.View style={[styles.words, { opacity: openOpacity }]}>
          <AnimatedText
            numberOfLines={1}
            style={[styles.label, { color: colors.ink }]}
          >
            {putBackLabel}
          </AnimatedText>
        </Animated.View>
      </View>
    </View>
  )
}

// Light and shade fall on the pocket the same way in every design.
const SHADOW_COLOR = 'black'
const LIGHT_COLOR = 'white'
const SHADOW_WIDTHS = [2, 5, 8, 11, 14, 17, 20]

const SHADOW_ROOM = 16
const NOTCH_DEPTH = 12
const SHADOW_WINDOW_HEIGHT = SHADOW_ROOM + NOTCH_DEPTH
const CARD_INSET = 12

// The pocket is drawn wider than any wallet and cut to size, so its notch keeps
// its shape and stays in the middle without measuring the screen.
const DRAWN_WIDTH = 1200

function writeLipPath(top: number): string {
  const bottom = top + NOTCH_DEPTH

  return [
    `M0 ${top}H546`,
    `C562 ${top} 562 ${bottom} 580 ${bottom}`,
    `H620`,
    `C638 ${bottom} 638 ${top} 654 ${top}`,
    `H${DRAWN_WIDTH}`,
  ].join('')
}

function writePocketPath(): string {
  return `${writeLipPath(0)}V${POCKET_HEIGHT}H0Z`
}

function pickColors(variant: CardWalletVariant, design: Design) {
  switch (variant) {
    case 'secondary':
      return { pocket: design.secondary, ink: design.secondaryForeground }

    case 'primary':
      return { pocket: design.primary, ink: design.primaryForeground }
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: POCKET_HEIGHT,
    },
    pocket: {
      height: POCKET_HEIGHT,
      overflow: 'hidden',
      borderTopStartRadius: design.radiusMedium,
      borderTopEndRadius: design.radiusMedium,
      borderBottomStartRadius: design.radiusExtraLarge,
      borderBottomEndRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    shadowWindow: {
      position: 'absolute',
      top: -SHADOW_ROOM,
      start: CARD_INSET,
      end: CARD_INSET,
      height: SHADOW_WINDOW_HEIGHT,
      overflow: 'hidden',
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: '50%',
      marginStart: -DRAWN_WIDTH / 2,
    },
    words: {
      position: 'absolute',
      top: NOTCH_DEPTH,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.dialogPadding,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '600',
      letterSpacing: -0.1,
    },
  })

  return styles
}

prepareStyles(createStyles)
