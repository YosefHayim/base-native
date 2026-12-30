import { useEffect, useId } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  FALL_MOMENTS,
  type PunchHole,
  placeHole,
  planDotFall,
} from './punch-card-rules'

interface CardHoleProps {
  hole: number
  shape: PunchHole
  isPunched: boolean
  isReward: boolean
  // The hole that the next punch goes into, and how far the punch is down.
  press: Animated.Value | null
  // While its dot falls: how many others fall before it.
  fallsAfter: number | undefined
  onFallEnd: (hole: number) => void
}

interface FallingDotProps {
  hole: number
  shape: PunchHole
  fallsAfter: number
  onEnd: (hole: number) => void
}

const HOLE_PATHS: Record<PunchHole, string> = {
  circle: 'M50 20a30 30 0 1 0 0 60a30 30 0 1 0 0-60z',
  heart:
    'M50 82C30 68 17 56 17 40C17 28 26 20 36 20C42 20 47 23 50 28C53 23 58 20 64 20C74 20 83 28 83 40C83 56 70 68 50 82Z',
  star: 'M50 15L60.6 36.600L84.200 40.100L67.100 56.700L71.200 80.200L50 69.100L28.800 80.200L32.900 56.700L15.800 40.100L39.400 36.600Z',
}

const FALL_MILLISECONDS = 1050
const MILLISECONDS_BETWEEN_DOTS = 110

export function CardHole({
  hole,
  shape,
  isPunched,
  isReward,
  press,
  fallsAfter,
  onFallEnd,
}: CardHoleProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.cell}>
      <Svg
        height="100%"
        style={styles.layer}
        viewBox="0 0 100 100"
        width="100%"
      >
        <Path
          d="M50 10a40 40 0 1 0 0 80a40 40 0 1 0 0-80z"
          fill="none"
          opacity={0.42}
          stroke={design.primaryForeground}
          strokeWidth={2.6}
        />
      </Svg>

      <View style={styles.print}>
        {isReward && (
          <Icon
            color={design.primaryForeground}
            height={20}
            name="gift"
            width={20}
          />
        )}
        {isReward == false && (
          <Text allowFontScaling={false} style={styles.number}>
            {hole + 1}
          </Text>
        )}
      </View>

      {press != null && (
        <Animated.View
          style={[
            styles.punch,
            {
              opacity: press,
              transform: [
                {
                  scale: press.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1.45, 1],
                  }),
                },
              ],
            },
          ]}
        />
      )}

      {isPunched && <CutHole hole={hole} shape={shape} />}

      {fallsAfter != null && (
        <FallingDot
          fallsAfter={fallsAfter}
          hole={hole}
          onEnd={onFallEnd}
          shape={shape}
        />
      )}
    </View>
  )
}

// What lies under the card shows through, in the shadow of the paper's edge.
function CutHole({ hole, shape }: { hole: number; shape: PunchHole }) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  // A paint address breaks on the colons that useId puts in.
  const clipId = `hole-${useId().replaceAll(':', '')}`
  const { shiftX, shiftY, turn } = placeHole(hole)
  const path = HOLE_PATHS[shape]

  const place = {
    transform: [
      { translateX: shiftX },
      { translateY: shiftY },
      { rotate: `${turn}deg` },
    ],
  }

  return (
    <View style={[styles.layer, styles.whole, place]}>
      <Svg height="100%" viewBox="0 0 100 100" width="100%">
        <Defs>
          <ClipPath id={clipId}>
            <Path d={path} />
          </ClipPath>
        </Defs>
        <Path d={path} fill={design.background} />
        <G clipPath={`url(#${clipId})`}>
          <Rect
            fill={design.foreground}
            height={100}
            opacity={0.34}
            width={100}
          />
          <Path d={path} fill={design.background} opacity={0.55} y={4} />
          <Path d={path} fill={design.background} y={8} />
        </G>
        <Path
          d={path}
          fill="none"
          opacity={0.25}
          stroke={design.primaryForeground}
          strokeWidth={1.4}
        />
      </Svg>
    </View>
  )
}

function FallingDot({ hole, shape, fallsAfter, onEnd }: FallingDotProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(0)
  const { across, down, turn, flips } = planDotFall(hole)

  useEffect(
    function fall() {
      const falling = Animated.timing(progress, {
        toValue: 1,
        delay: fallsAfter * MILLISECONDS_BETWEEN_DOTS * timeScale,
        duration: FALL_MILLISECONDS * timeScale,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      falling.start(function leave({ finished }) {
        if (finished) {
          onEnd(hole)
        }
      })

      return function stopFalling() {
        falling.stop()
      }
    },
    [fallsAfter, hole, onEnd, progress, timeScale],
  )

  const place = {
    opacity: progress.interpolate({
      inputRange: [0, 0.75, 1],
      outputRange: [1, 1, 0],
    }),
    transform: [
      { perspective: 300 },
      {
        translateX: progress.interpolate({
          inputRange: FALL_MOMENTS,
          outputRange: across,
        }),
      },
      {
        translateY: progress.interpolate({
          inputRange: FALL_MOMENTS,
          outputRange: down,
        }),
      },
      {
        rotateZ: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${turn}deg`],
        }),
      },
      {
        rotateX: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${flips * 180}deg`],
        }),
      },
    ],
  }

  return (
    <Animated.View style={[styles.layer, styles.whole, styles.dot, place]}>
      <Svg height="100%" viewBox="0 0 100 100" width="100%">
        <Path
          d={HOLE_PATHS[shape]}
          fill={design.primary}
          stroke={design.primaryForeground}
          strokeOpacity={0.8}
          strokeWidth={2}
        />
      </Svg>
    </Animated.View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cell: {
      flex: 1,
      aspectRatio: 1,
    },
    layer: {
      position: 'absolute',
      top: 0,
      start: 0,
      pointerEvents: 'none',
    },
    whole: {
      width: '100%',
      height: '100%',
    },
    print: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    number: {
      color: design.primaryForeground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
      opacity: 0.6,
    },
    // The steel ring of the punch, that closes around the hole.
    punch: {
      position: 'absolute',
      top: '12%',
      bottom: '12%',
      start: '12%',
      end: '12%',
      borderWidth: 3,
      borderColor: STEEL,
      borderRadius: 100,
      boxShadow:
        '0 1px 2px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.6)',
      pointerEvents: 'none',
    },
    dot: {
      zIndex: 2,
    },
  })

  return styles
}

// Steel looks the same in every design.
const STEEL = '#aeb4bd'

prepareStyles(createStyles)
