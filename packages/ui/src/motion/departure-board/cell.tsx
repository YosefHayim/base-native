import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import { pickNextLetter } from './drum'

export type DepartureBoardSize = 'sm' | 'md' | 'lg'

interface FlapCellProps {
  letter: string
  size: DepartureBoardSize
  accent: boolean
  waitMilliseconds: number
}

interface Landing {
  letter: string
  isOnTheWay: boolean
}

interface FallingFlapProps {
  from: string
  target: string
  size: DepartureBoardSize
  accent: boolean
  waitMilliseconds: number
  onLanded: (landing: Landing) => void
}

interface HalfLetterProps {
  letter: string
  half: 'upper' | 'lower'
  size: DepartureBoardSize
  accent: boolean
}

interface AxleProps {
  size: DepartureBoardSize
}

interface FallTiming {
  fall: Animated.Value
  isLast: boolean
  waitMilliseconds: number
  timeScale: number
}

interface CellSize {
  height: number
  letter: number
  gap: number
  corner: number
  axle: number
  axleOpacity: number
  hinge: number
}

export function FlapCell({
  letter,
  size,
  accent: hasAccent,
  waitMilliseconds,
}: FlapCellProps) {
  const styles = useStyles(createStyles)[size]
  const isMotionReduced = useReducedMotion()
  const [landing, setLanding] = useState<Landing>({ letter, isOnTheWay: false })

  if (isMotionReduced || landing.letter == letter) {
    return (
      <View style={styles.cell}>
        <HalfLetter
          accent={hasAccent}
          half="upper"
          letter={letter}
          size={size}
        />
        <HalfLetter
          accent={hasAccent}
          half="lower"
          letter={letter}
          size={size}
        />
        <Axle size={size} />
      </View>
    )
  }

  return (
    <View style={styles.cell}>
      <FallingFlap
        accent={hasAccent}
        from={landing.letter}
        key={landing.letter}
        onLanded={setLanding}
        size={size}
        target={letter}
        waitMilliseconds={pickWait(landing, waitMilliseconds)}
      />
      <Axle size={size} />
    </View>
  )
}

// One flap has two faces: the upper half of the old letter falls to the middle,
// and from there its back, the lower half of the new letter, falls on.
function FallingFlap({
  from,
  target,
  size,
  accent: hasAccent,
  waitMilliseconds,
  onLanded,
}: FallingFlapProps) {
  const styles = useStyles(createStyles)[size]
  const timeScale = useTimeScale()
  const fall = useAnimatedValue(0)

  // A flap that is already falling keeps its letter when the text changes again.
  const [flap] = useState(function pickFlap() {
    const to = pickNextLetter(from, target)

    return { to, isLast: to == target, waitMilliseconds }
  })

  useEffect(
    function letFlapFall() {
      const falling = createFalling({
        fall,
        isLast: flap.isLast,
        waitMilliseconds: flap.waitMilliseconds,
        timeScale,
      })

      falling.start(function land({ finished: hasLanded }) {
        if (hasLanded) {
          onLanded({ letter: flap.to, isOnTheWay: flap.isLast == false })
        }
      })

      return function stopFlap() {
        falling.stop()
      }
    },
    [fall, flap, onLanded, timeScale],
  )

  return (
    <>
      <HalfLetter
        accent={hasAccent}
        half="upper"
        letter={flap.to}
        size={size}
      />
      <HalfLetter accent={hasAccent} half="lower" letter={from} size={size} />
      <Animated.View
        style={[
          styles.half,
          styles.lowerHalf,
          styles.shade,
          describeCastShadow(fall),
        ]}
      />

      <Animated.View
        style={[styles.half, styles.upperFlap, describeFrontFall(fall, size)]}
      >
        <HalfLetter accent={hasAccent} half="upper" letter={from} size={size} />
        <Animated.View
          style={[styles.half, styles.shade, describeFrontShade(fall)]}
        />
      </Animated.View>

      <Animated.View
        style={[styles.half, styles.lowerFlap, describeBackFall(fall, size)]}
      >
        <HalfLetter
          accent={hasAccent}
          half="lower"
          letter={flap.to}
          size={size}
        />
        <Animated.View
          style={[
            styles.half,
            styles.lowerHalf,
            styles.light,
            describeGlint(fall),
          ]}
        />
      </Animated.View>
    </>
  )
}

function HalfLetter({
  letter,
  half,
  size,
  accent: hasAccent,
}: HalfLetterProps) {
  const styles = useStyles(createStyles)[size]
  const isLower = half == 'lower'

  return (
    <View
      style={[
        styles.half,
        styles.halfFace,
        isLower && styles.lowerHalf,
        isLower && styles.lowerFace,
      ]}
    >
      <Text
        allowFontScaling={false}
        style={[
          styles.letter,
          hasAccent && styles.accentLetter,
          isLower && styles.lowerLetter,
        ]}
      >
        {letter}
      </Text>
    </View>
  )
}

function Axle({ size }: AxleProps) {
  const styles = useStyles(createStyles)[size]

  return (
    <>
      <View style={styles.axle} />
      <View style={styles.hinges} />
    </>
  )
}

const FLIP_MILLISECONDS = 84
const LAST_FLIP_MILLISECONDS = 170
const REBOUND_MILLISECONDS = 75
const REBOUND_HEIGHT = 0.93

// The board is one dark object in both themes, so these do not follow them.
export const boardColors = {
  housing: '#151517',
  housingEdge: '#2e2e32',
  upperFlap: '#343438',
  lowerFlap: '#2a2a2e',
  flapEdge: '#4a4a50',
  letter: '#f5f3ec',
  accentLetter: '#ffc552',
  title: '#a3a3aa',
  shade: '#000000',
  light: '#ffffff',
}

// The axle is fainter on small cells, so an E or a plus does not look struck
// out. There the two tones of the flap show where it splits.
const cellSizes: Record<DepartureBoardSize, CellSize> = {
  sm: {
    height: 22,
    letter: 13,
    gap: 1,
    corner: 2,
    axle: 0.5,
    axleOpacity: 0.35,
    hinge: 0,
  },
  md: {
    height: 32,
    letter: 20,
    gap: 2,
    corner: 3,
    axle: 1,
    axleOpacity: 0.5,
    hinge: 6,
  },
  lg: {
    height: 52,
    letter: 33,
    gap: 3,
    corner: 4,
    axle: 2,
    axleOpacity: 0.7,
    hinge: 8,
  },
}

function pickWait(landing: Landing, waitMilliseconds: number): number {
  if (landing.isOnTheWay) {
    return 0
  }

  return waitMilliseconds
}

function createFalling({
  fall,
  isLast,
  waitMilliseconds,
  timeScale,
}: FallTiming) {
  const useNativeDriver = canUseNativeDriver()

  if (isLast == false) {
    return Animated.sequence([
      Animated.delay(waitMilliseconds * timeScale),
      Animated.timing(fall, {
        toValue: 1,
        duration: FLIP_MILLISECONDS * timeScale,
        easing: Easing.linear,
        useNativeDriver,
      }),
    ])
  }

  return Animated.sequence([
    Animated.delay(waitMilliseconds * timeScale),
    Animated.timing(fall, {
      toValue: 1,
      duration: LAST_FLIP_MILLISECONDS * timeScale,
      easing: Easing.in(Easing.quad),
      useNativeDriver,
    }),
    Animated.timing(fall, {
      toValue: REBOUND_HEIGHT,
      duration: REBOUND_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.quad),
      useNativeDriver,
    }),
    Animated.timing(fall, {
      toValue: 1,
      duration: REBOUND_MILLISECONDS * timeScale,
      easing: Easing.in(Easing.quad),
      useNativeDriver,
    }),
  ])
}

function describeFrontFall(fall: Animated.Value, size: DepartureBoardSize) {
  const degrees = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-90deg', '-90deg'],
  })

  return { transform: [pickPerspective(size), { rotateX: degrees }] }
}

function describeBackFall(fall: Animated.Value, size: DepartureBoardSize) {
  const degrees = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['90deg', '90deg', '0deg'],
  })

  return { transform: [pickPerspective(size), { rotateX: degrees }] }
}

function pickPerspective(size: DepartureBoardSize) {
  return { perspective: cellSizes[size].height * 5 }
}

// The light comes from above: the front turns away from it, the back lands
// through it.
function describeFrontShade(fall: Animated.Value) {
  const opacity = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.6, 0.6],
  })

  return { opacity }
}

function describeGlint(fall: Animated.Value) {
  const opacity = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.24, 0.24, 0],
  })

  return { opacity }
}

function describeCastShadow(fall: Animated.Value) {
  const opacity = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.45, 0.45],
  })

  return { opacity }
}

function createStyles(design: Design) {
  return {
    sm: describeSizeLooks(design, cellSizes.sm),
    md: describeSizeLooks(design, cellSizes.md),
    lg: describeSizeLooks(design, cellSizes.lg),
  }
}

function describeSizeLooks(design: Design, cellSize: CellSize) {
  const halfHeight = cellSize.height / 2
  const corner = Math.min(cellSize.corner, design.radiusMedium)

  const styles = StyleSheet.create({
    cell: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      height: cellSize.height,
      marginHorizontal: cellSize.gap / 2,
    },
    half: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: halfHeight,
      borderTopStartRadius: corner,
      borderTopEndRadius: corner,
    },
    lowerHalf: {
      top: halfHeight,
      borderTopStartRadius: 0,
      borderTopEndRadius: 0,
      borderBottomStartRadius: corner,
      borderBottomEndRadius: corner,
    },
    halfFace: {
      overflow: 'hidden',
      backgroundColor: boardColors.upperFlap,
      boxShadow: `inset 0 1px 0 ${boardColors.flapEdge}`,
    },
    lowerFace: {
      backgroundColor: boardColors.lowerFlap,
      boxShadow: 'none',
    },
    // The moving halves turn around the axle in the middle of the cell.
    upperFlap: {
      transformOrigin: 'bottom',
    },
    lowerFlap: {
      height: cellSize.height,
      transformOrigin: 'center',
    },
    shade: {
      backgroundColor: boardColors.shade,
    },
    light: {
      backgroundColor: boardColors.light,
    },
    letter: {
      height: cellSize.height,
      color: boardColors.letter,
      fontSize: cellSize.letter,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
      lineHeight: cellSize.height,
      textAlign: 'center',
      userSelect: 'none',
    },
    accentLetter: {
      color: boardColors.accentLetter,
    },
    lowerLetter: {
      marginTop: -halfHeight,
    },
    axle: {
      position: 'absolute',
      top: halfHeight - Math.floor(cellSize.axle / 2),
      start: 0,
      end: 0,
      height: cellSize.axle,
      backgroundColor: boardColors.housing,
      opacity: cellSize.axleOpacity,
    },
    hinges: {
      position: 'absolute',
      top: halfHeight - cellSize.hinge / 2,
      start: 0,
      end: 0,
      height: cellSize.hinge,
      borderStartWidth: cellSize.axle,
      borderEndWidth: cellSize.axle,
      borderColor: boardColors.housing,
    },
  })

  return styles
}

prepareStyles(createStyles)
