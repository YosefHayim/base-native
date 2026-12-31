import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useIsOnScreen } from '../../illustrations/illustration/on-screen'
import {
  type BackgroundBox,
  drawDriftingLine,
  drawGrain,
  listOrbitMoments,
  listOrbitPlaces,
} from './drawing'

export type MovingBackgroundVariant = 'glow' | 'lines' | 'grain' | 'dots'

interface MovingBackgroundProps {
  variant?: MovingBackgroundVariant
  color?: string
  paused?: boolean
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SceneProps {
  box: BackgroundBox
  color: string
  isMoving: boolean
}

interface LightProps {
  color: string
  strength: number
  size: number
  place: { left: number; top: number }
  turn: Animated.Value
  start: number
}

export function MovingBackground({
  variant = 'glow',
  color,
  paused = false,
  children,
  style,
}: MovingBackgroundProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const frame = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(frame)
  const isMotionReduced = useReducedMotion()
  const [box, setBox] = useState<BackgroundBox | null>(null)

  function rememberBox({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    if (width > 0 && height > 0) {
      setBox({ width, height })
    }
  }

  return (
    <View onLayout={rememberBox} ref={frame} style={[styles.frame, style]}>
      {box != null && (
        <View
          aria-hidden
          pointerEvents="none"
          style={[styles.layer, PHONE_DIRECTION]}
        >
          <Scene
            box={box}
            color={color ?? design.primary}
            isMoving={paused == false && isOnScreen && isMotionReduced == false}
            variant={variant}
          />
        </View>
      )}
      {children}
    </View>
  )
}

function Scene({
  variant,
  ...scene
}: SceneProps & { variant: MovingBackgroundVariant }) {
  switch (variant) {
    case 'glow':
      return <Glow {...scene} />

    case 'lines':
      return <DriftingLines {...scene} />

    case 'grain':
      return <Grain {...scene} />

    case 'dots':
      return <LitDots {...scene} />
  }
}

function Glow({ box, color, isMoving }: SceneProps) {
  const design = useDesign()
  const turn = useTurn({ milliseconds: 26_000, isMoving })
  const size = Math.max(box.width, box.height)

  return (
    <>
      <Light
        color={color}
        place={{ left: box.width * 0.86, top: box.height * 0.1 }}
        size={size * 1.15}
        start={0}
        strength={0.34}
        turn={turn}
      />
      <Light
        color={color}
        place={{ left: box.width * 0.08, top: box.height * 0.92 }}
        size={size * 0.95}
        start={0.4}
        strength={0.2}
        turn={turn}
      />
      <Light
        color={design.background}
        place={{ left: box.width * 0.5, top: box.height * 0.42 }}
        size={size * 0.8}
        start={0.7}
        strength={0.7}
        turn={turn}
      />
    </>
  )
}

function Light({ color, strength, size, place, turn, start }: LightProps) {
  const paintId = `moving-light-${useId().replaceAll(':', '')}`

  const lightPlace: ViewStyle = {
    position: 'absolute',
    left: place.left - size / 2,
    top: place.top - size / 2,
    width: size,
    height: size,
  }

  return (
    <Animated.View
      style={[lightPlace, describeOrbit({ turn, start, reach: size * 0.14 })]}
    >
      <Svg height={size} width={size}>
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={paintId} r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={strength} />
            <Stop
              offset="0.35"
              stopColor={color}
              stopOpacity={strength * 0.66}
            />
            <Stop
              offset="0.7"
              stopColor={color}
              stopOpacity={strength * 0.18}
            />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill={`url(#${paintId})`}
          r={size / 2}
        />
      </Svg>
    </Animated.View>
  )
}

// Two sheets of lines drift at two speeds, so they weave like silk.
function DriftingLines({ box, color, isMoving }: SceneProps) {
  const styles = useStyles(createStyles)
  const frontTurn = useTurn({ milliseconds: 38_000, isMoving })
  const backTurn = useTurn({ milliseconds: 61_000, isMoving })

  return (
    <>
      <LineSheet box={box} color={color} opacity={0.13} turn={backTurn} />
      <View style={[styles.layer, styles.turnedOver]}>
        <LineSheet box={box} color={color} opacity={0.26} turn={frontTurn} />
      </View>
      <FadedSides />
    </>
  )
}

interface LineSheetProps {
  box: BackgroundBox
  color: string
  opacity: number
  turn: Animated.Value
}

function LineSheet({ box, color, opacity, turn }: LineSheetProps) {
  const styles = useStyles(createStyles)
  const { width, height } = box
  const lineIndexes = [...Array.from({ length: LINE_COUNT }).keys()]

  const place = turn.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width],
  })

  return (
    <Animated.View
      style={[styles.layer, { transform: [{ translateX: place }] }]}
    >
      <Svg height={height} style={styles.wide} width={width * 2}>
        {lineIndexes.map(function drawLine(lineIndex) {
          return (
            <Path
              d={drawDriftingLine({
                width,
                height,
                lineIndex,
                lineCount: LINE_COUNT,
              })}
              fill="none"
              key={lineIndex}
              stroke={color}
              strokeOpacity={opacity}
              strokeWidth={1}
            />
          )
        })}
      </Svg>
    </Animated.View>
  )
}

function FadedSides() {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const paintId = `moving-sides-${useId().replaceAll(':', '')}`

  return (
    <Svg height="100%" style={styles.layer} width="100%">
      <Defs>
        <LinearGradient id={paintId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={design.background} stopOpacity={1} />
          <Stop offset="0.25" stopColor={design.background} stopOpacity={0} />
          <Stop offset="0.75" stopColor={design.background} stopOpacity={0} />
          <Stop offset="1" stopColor={design.background} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
    </Svg>
  )
}

function Grain({ box, color, isMoving }: SceneProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const turn = useTurn({ milliseconds: 34_000, isMoving })
  const size = Math.max(box.width, box.height)

  return (
    <>
      <Light
        color={color}
        place={{ left: box.width * 0.5, top: box.height * 1.05 }}
        size={size * 1.5}
        start={0.1}
        strength={0.34}
        turn={turn}
      />
      <Animated.View
        style={[
          styles.grain,
          describeOrbit({ turn, start: 0.5, reach: GRAIN_MARGIN * 0.9 }),
        ]}
      >
        <GrainSheet color={design.foreground} opacity={0.15} seed={11} />
      </Animated.View>
      <Animated.View
        style={[
          styles.grain,
          describeOrbit({ turn, start: 0, reach: GRAIN_MARGIN * 0.9 }),
        ]}
      >
        <GrainSheet color={design.background} opacity={0.5} seed={29} />
      </Animated.View>
    </>
  )
}

interface GrainSheetProps {
  color: string
  opacity: number
  seed: number
}

function GrainSheet({ color, opacity, seed }: GrainSheetProps) {
  const patternId = `moving-grain-${useId().replaceAll(':', '')}`
  const [grains] = useState(function drawGrains() {
    return drawGrain({ count: GRAIN_COUNT, side: GRAIN_SIDE, seed })
  })

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <Pattern
          height={GRAIN_SIDE}
          id={patternId}
          patternUnits="userSpaceOnUse"
          width={GRAIN_SIDE}
        >
          <Path
            d={grains}
            stroke={color}
            strokeLinecap="round"
            strokeOpacity={opacity}
            strokeWidth={0.8}
          />
        </Pattern>
      </Defs>
      <Rect fill={`url(#${patternId})`} height="100%" width="100%" />
    </Svg>
  )
}

// The dots stand still. A curtain with a soft hole wanders over them, so it
// looks as if a light passed behind.
function LitDots({ box, color, isMoving }: SceneProps) {
  const design = useDesign()
  const turn = useTurn({ milliseconds: 22_000, isMoving })
  const reactId = useId().replaceAll(':', '')
  const dotsId = `moving-dots-${reactId}`
  const holeId = `moving-hole-${reactId}`
  const size = Math.max(box.width, box.height) * 2.4

  const curtainPlace: ViewStyle = {
    position: 'absolute',
    left: (box.width - size) / 2,
    top: (box.height - size) / 2,
  }

  return (
    <>
      <Svg height={box.height} width={box.width}>
        <Defs>
          <Pattern
            height={DOT_SPACING}
            id={dotsId}
            patternUnits="userSpaceOnUse"
            width={DOT_SPACING}
          >
            <Circle
              cx={DOT_SPACING / 2}
              cy={DOT_SPACING / 2}
              fill={color}
              r={1.3}
            />
          </Pattern>
        </Defs>
        <Rect fill={`url(#${dotsId})`} height={box.height} width={box.width} />
      </Svg>

      <Animated.View
        style={[
          curtainPlace,
          describeOrbit({ turn, start: 0.15, reach: size * 0.15 }),
        ]}
      >
        <Svg height={size} width={size}>
          <Defs>
            <RadialGradient cx="50%" cy="50%" id={holeId} r="50%">
              <Stop
                offset="0"
                stopColor={design.background}
                stopOpacity={0.35}
              />
              <Stop
                offset="0.42"
                stopColor={design.background}
                stopOpacity={0.88}
              />
              <Stop
                offset="1"
                stopColor={design.background}
                stopOpacity={0.88}
              />
            </RadialGradient>
          </Defs>
          <Rect fill={`url(#${holeId})`} height={size} width={size} />
        </Svg>
      </Animated.View>
    </>
  )
}

interface Turning {
  milliseconds: number
  isMoving: boolean
}

// Rests where it is, and goes on from there instead of jumping to the start.
function useTurn({ milliseconds, isMoving }: Turning): Animated.Value {
  const restingPlace = useRef(0)
  const turn = useAnimatedValue(0)

  useEffect(
    function keepTurning() {
      if (isMoving == false) {
        return
      }

      function turnOnce() {
        const round = Animated.timing(turn, {
          toValue: 1,
          duration: milliseconds * (1 - restingPlace.current),
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        })

        round.start(function turnAgain({ finished }) {
          if (finished) {
            restingPlace.current = 0
            turn.setValue(0)
            turnOnce()
          }
        })
      }

      turnOnce()

      return function rest() {
        turn.stopAnimation(function rememberPlace(place) {
          restingPlace.current = place
        })
      }
    },
    [isMoving, milliseconds, turn],
  )

  return turn
}

interface OrbitRequest {
  turn: Animated.Value
  start: number
  reach: number
}

function describeOrbit({ turn, start, reach }: OrbitRequest) {
  const moments = listOrbitMoments()

  const translateX = turn.interpolate({
    inputRange: moments,
    outputRange: listOrbitPlaces({ start, reach }),
  })

  const translateY = turn.interpolate({
    inputRange: moments,
    outputRange: listOrbitPlaces({ start: start + 0.3, reach: reach * 0.7 }),
  })

  return { transform: [{ translateX }, { translateY }] }
}

// A phone swaps left and right for the whole app. A drawing has no language.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

const PHONE_DIRECTION = pickPhoneDirection()
const LINE_COUNT = 15
const DOT_SPACING = 16
const GRAIN_SIDE = 140
const GRAIN_COUNT = 4200
const GRAIN_MARGIN = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    layer: {
      ...StyleSheet.absoluteFill,
    },
    turnedOver: {
      transform: [{ scaleX: -1 }],
    },
    // Held at its left, or a right-to-left page lets it stick out on the wrong
    // side and the lines drift out of sight.
    wide: {
      position: 'absolute',
      top: 0,
      left: 0,
    },
    grain: {
      position: 'absolute',
      top: -GRAIN_MARGIN,
      bottom: -GRAIN_MARGIN,
      left: -GRAIN_MARGIN,
      right: -GRAIN_MARGIN,
    },
  })

  return styles
}

prepareStyles(createStyles)
