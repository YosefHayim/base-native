import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import {
  type ConfettiFlight,
  type ConfettiOrigin,
  type ConfettiPattern,
  type ConfettiShape,
  FLIGHT_MOMENTS,
  planConfettiFlights,
  readConfettiMilliseconds,
} from './confetti-flight'

export type { ConfettiOrigin, ConfettiPattern } from './confetti-flight'

export interface ConfettiHandle {
  fire: () => void
}

interface ConfettiProps {
  ref?: Ref<ConfettiHandle>
  pattern?: ConfettiPattern
  count?: number
  colors?: readonly string[]
  emoji?: readonly string[]
  origin?: ConfettiOrigin
  onFinish?: () => void
  style?: StyleProp<ViewStyle>
}

interface StageSize {
  height: number
  width: number
}

interface Shower {
  colors: readonly string[]
  emoji: readonly string[]
  flights: readonly ConfettiFlight[]
  id: number
  milliseconds: number
}

interface ConfettiShowerProps {
  onFinish: (showerId: number) => void
  shower: Shower
}

interface PaperPieceProps {
  color: string
  flight: ConfettiFlight
  progress: Animated.Value
}

interface EmojiPieceProps {
  emoji: string
  flight: ConfettiFlight
  progress: Animated.Value
}

// Paper keeps its own colours, so a party looks the same in light and dark.
const FESTIVE_COLORS = [
  '#FF5D5D',
  '#FFB52E',
  '#2CC08F',
  '#3E9BFF',
  '#9A6BFF',
  '#FF7EB9',
]
const NO_EMOJI: readonly string[] = []
const LOW_MIDDLE: ConfettiOrigin = { across: 0.5, down: 0.65 }
const DEFAULT_COUNT = 70
const FADE_FROM = 0.8
const EMOJI_SIZE = 24
const EMOJI_SWING_DEGREES = 40
const STAGE_LAYER = 10

export function Confetti({
  ref,
  pattern = 'burst',
  count = DEFAULT_COUNT,
  colors = FESTIVE_COLORS,
  emoji = NO_EMOJI,
  origin = LOW_MIDDLE,
  onFinish,
  style,
}: ConfettiProps) {
  const [showers, setShowers] = useState<readonly Shower[]>([])
  const stageRef = useRef<StageSize | null>(null)
  const waitingShowersRef = useRef(0)
  const nextShowerIdRef = useRef(1)
  const onFinishRef = useRef(onFinish)

  useLayoutEffect(
    function rememberOnEnd() {
      onFinishRef.current = onFinish
    },
    [onFinish],
  )

  const finishShower = useCallback(function finishShower(showerId: number) {
    setShowers(function removeShower(playingShowers) {
      return playingShowers.filter(function isOtherShower(shower) {
        return shower.id != showerId
      })
    })

    onFinishRef.current?.()
  }, [])

  function startShower(stage: StageSize) {
    const flights = planConfettiFlights({
      count,
      height: stage.height,
      origin,
      pattern,
      random: Math.random,
      width: stage.width,
    })

    const shower: Shower = {
      colors,
      emoji,
      flights,
      id: nextShowerIdRef.current,
      milliseconds: readConfettiMilliseconds(pattern),
    }

    nextShowerIdRef.current += 1

    setShowers(function addShower(playingShowers) {
      return [...playingShowers, shower]
    })
  }

  function fire() {
    const stage = stageRef.current

    if (stage == null) {
      waitingShowersRef.current += 1
      return
    }

    startShower(stage)
  }

  useImperativeHandle(ref, function createHandle() {
    return { fire }
  })

  function handleStageLayout(event: LayoutChangeEvent) {
    const stage = event.nativeEvent.layout

    stageRef.current = stage

    while (waitingShowersRef.current > 0) {
      waitingShowersRef.current -= 1
      startShower(stage)
    }
  }

  function showShower(shower: Shower) {
    return (
      <ConfettiShower key={shower.id} onFinish={finishShower} shower={shower} />
    )
  }

  return (
    <View
      accessibilityElementsHidden={true}
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      onLayout={handleStageLayout}
      pointerEvents="none"
      style={[styles.stage, pickMeasuringLook(), style]}
    >
      {showers.map(showShower)}
    </View>
  )
}

function ConfettiShower({ onFinish, shower }: ConfettiShowerProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const progress = useAnimatedValue(0)

  useEffect(
    function playShower() {
      const shownFlight = Animated.timing(progress, {
        toValue: 1,
        duration: shower.milliseconds,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      shownFlight.start(function endShower({ finished }) {
        if (finished) {
          onFinish(shower.id)
        }
      })

      return function stopShower() {
        shownFlight.stop()
      }
    },
    [onFinish, progress, shower],
  )

  function showPiece(flight: ConfettiFlight, place: number) {
    const emoji = pickInTurn(shower.emoji, place)

    if (emoji != null) {
      return (
        <EmojiPiece
          emoji={emoji}
          flight={flight}
          key={place}
          progress={progress}
        />
      )
    }

    const color = pickInTurn(shower.colors, place) ?? design.primary

    return (
      <PaperPiece
        color={color}
        flight={flight}
        key={place}
        progress={progress}
      />
    )
  }

  // The shower still takes its time, so what the app does next stays the same.
  if (isMotionReduced) {
    return null
  }

  return shower.flights.map(showPiece)
}

function PaperPiece({ color, flight, progress }: PaperPieceProps) {
  const place = readPlace(progress, flight)
  const tilt = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [`${flight.startTilt}deg`, `${flight.endTilt}deg`],
  })
  const flip = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${flight.flipDegrees}deg`],
  })

  const paperLook = {
    backgroundColor: color,
    opacity: place.opacity,
    transform: [
      { translateX: place.across },
      { translateY: place.down },
      { rotate: tilt },
      { rotateX: flip },
      { scale: flight.size },
    ],
  }

  const shapeLook = pickShapeLook(flight.shape)

  return <Animated.View style={[styles.piece, shapeLook, paperLook]} />
}

function pickShapeLook(shape: ConfettiShape): ViewStyle {
  switch (shape) {
    case 'strip':
      return styles.strip

    case 'square':
      return styles.square

    case 'dot':
      return styles.dot

    case 'ribbon':
      return styles.ribbon
  }
}

function EmojiPiece({ emoji, flight, progress }: EmojiPieceProps) {
  const place = readPlace(progress, flight)
  const swingDegrees = EMOJI_SWING_DEGREES * flight.size
  const swing = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [`${-swingDegrees}deg`, `${swingDegrees}deg`],
  })

  const emojiLook = {
    opacity: place.opacity,
    transform: [
      { translateX: place.across },
      { translateY: place.down },
      { rotate: swing },
      { scale: flight.size },
    ],
  }

  return (
    <Animated.View style={[styles.piece, styles.emoji, emojiLook]}>
      <Text allowFontScaling={false} style={styles.emojiMark}>
        {emoji}
      </Text>
    </Animated.View>
  )
}

function readPlace(progress: Animated.Value, flight: ConfettiFlight) {
  const across = progress.interpolate({
    inputRange: FLIGHT_MOMENTS,
    outputRange: flight.across,
  })
  const down = progress.interpolate({
    inputRange: FLIGHT_MOMENTS,
    outputRange: flight.down,
  })
  const opacity = progress.interpolate({
    inputRange: [0, flight.appearsAt, flight.appearsAt + 0.01, FADE_FROM, 1],
    outputRange: [0, 0, 1, 1, 0],
  })

  return { across, down, opacity }
}

// A flight is measured from the left edge. A phone set to a right-to-left
// language swaps left and right. A browser does not, and refuses this style.
function pickMeasuringLook(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

function pickInTurn(choices: readonly string[], place: number): string | null {
  const choice = choices[place % choices.length]

  if (choice == null) {
    return null
  }

  return choice
}

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    zIndex: STAGE_LAYER,
  },
  piece: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  strip: {
    width: 7,
    height: 13,
    marginLeft: -3.5,
    marginTop: -6.5,
    borderRadius: 1.5,
  },
  square: {
    width: 9,
    height: 9,
    marginLeft: -4.5,
    marginTop: -4.5,
    borderRadius: 2,
  },
  dot: {
    width: 8,
    height: 8,
    marginLeft: -4,
    marginTop: -4,
    borderRadius: 4,
  },
  ribbon: {
    width: 4,
    height: 18,
    marginLeft: -2,
    marginTop: -9,
    borderRadius: 2,
  },
  emoji: {
    marginLeft: -EMOJI_SIZE / 2,
    marginTop: -EMOJI_SIZE / 2,
  },
  emojiMark: {
    fontSize: EMOJI_SIZE,
  },
})
