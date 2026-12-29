import { useEffect, useMemo, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { AnimatedText } from '../design/text'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { SETTLE_MILLISECONDS, useBreath } from './breath-pacer-clock'
import { BreathFlower, BreathRing } from './breath-pacer-flower'
import {
  type BreathParts,
  type BreathPattern,
  type BreathPhase,
  describeOpenness,
  describeWordLight,
  fitWordSize,
  listBreathParts,
} from './breath-pacer-rhythm'

export type { BreathPattern, BreathPhase } from './breath-pacer-rhythm'
export type BreathPacerSize = 'sm' | 'md' | 'lg'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    breathPacer: BreathPacerWords
  }
}

interface BreathPacerWords {
  in: string
  holdFull: string
  out: string
  holdEmpty: string
  start: string
  pause: string
}

const englishWords = {
  in: 'In',
  holdFull: 'Hold',
  out: 'Out',
  holdEmpty: 'Hold',
  start: 'Start',
  // Only heard, with a screen reader.
  pause: 'Pause',
}

interface BreathPacerProps {
  pattern?: BreathPattern
  rounds?: number
  running?: boolean
  defaultRunning?: boolean
  onRunningChange?: (isRunning: boolean) => void
  onRoundEnd?: (finishedRounds: number) => void
  onFinish?: () => void
  pressable?: boolean
  quiet?: boolean
  size?: BreathPacerSize
  phaseLabels?: Partial<Record<BreathPhase, string>>
  startLabel?: string
  pauseLabel?: string
  style?: StyleProp<ViewStyle>
}

interface FlowerOptions {
  parts: BreathParts
  place: Animated.Value
  isResting: boolean
}

export function BreathPacer({
  pattern = CALM_PATTERN,
  rounds = Number.POSITIVE_INFINITY,
  running,
  defaultRunning = false,
  onRunningChange,
  onRoundEnd,
  onFinish,
  pressable: isPressable = true,
  quiet: isQuiet = false,
  size = 'md',
  phaseLabels,
  startLabel,
  pauseLabel,
  style,
}: BreathPacerProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [isStartedByPress, setIsStartedByPress] = useState(defaultRunning)
  const [isPressed, setIsPressed] = useState(false)

  const isRunning = running ?? isStartedByPress
  const words = useWords('breathPacer', englishWords, {
    ...phaseLabels,
    start: startLabel,
    pause: pauseLabel,
  })
  const labels: Record<BreathPhase, string> = {
    in: words.in,
    holdFull: words.holdFull,
    out: words.out,
    holdEmpty: words.holdEmpty,
  }
  const parts = useBreathParts(pattern)
  const allWords = [...Object.values(labels), words.start]
  const wordSize = fitWordSize(allWords, WORDS[size].fontSize)

  const { place, phase, hasBegun } = useBreath({
    parts,
    rounds,
    isRunning,
    onRoundEnd: tellRoundEnd,
    onFinish: finish,
  })

  const isWordFading = isRunning && hasBegun && isMotionReduced == false
  const openness = useOpenness({ parts, place, isResting: hasBegun == false })
  const wordLight = useMemo(
    function describeLight() {
      return place.interpolate(describeWordLight(parts))
    },
    [parts, place],
  )

  function changeRunning(isNowRunning: boolean) {
    setIsStartedByPress(isNowRunning)

    if (onRunningChange != null) {
      onRunningChange(isNowRunning)
    }
  }

  function tellRoundEnd(finishedRounds: number) {
    if (onRoundEnd != null) {
      onRoundEnd(finishedRounds)
    }
  }

  function finish() {
    changeRunning(false)

    if (onFinish != null) {
      onFinish()
    }
  }

  function handlePress() {
    changeRunning(isRunning == false)
  }

  function pressDown() {
    setIsPressed(true)
  }

  function letGo() {
    setIsPressed(false)
  }

  function pickWord() {
    if (isPressable && isRunning == false) {
      return words.start
    }

    return labels[phase]
  }

  function pickPressLabel() {
    if (isRunning) {
      return words.pause
    }

    return words.start
  }

  return (
    <View style={[looks.frame, FRAMES[size], style]}>
      <View
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[looks.drawing, FRAMES[size]]}
      >
        <BreathRing
          hasBegun={hasBegun}
          parts={parts}
          phase={phase}
          place={place}
          side={FRAMES[size].width}
        />

        <BreathFlower openness={openness} side={FRAMES[size].width} />

        <View
          style={[looks.pearl, PEARLS[size], isPressed && looks.pressedPearl]}
        >
          <AnimatedText
            adjustsFontSizeToFit
            numberOfLines={2}
            style={[
              looks.word,
              WORDS[size],
              { fontSize: wordSize },
              isWordFading && { opacity: wordLight },
            ]}
          >
            {pickWord()}
          </AnimatedText>
        </View>
      </View>

      {isPressable && (
        <Pressable
          accessibilityLabel={pickPressLabel()}
          accessibilityRole="button"
          onPress={handlePress}
          onPressIn={pressDown}
          onPressOut={letGo}
          style={looks.pressArea}
        />
      )}

      {isRunning && isQuiet == false && <Announcement words={labels[phase]} />}
    </View>
  )
}

// An app often writes the pattern inside its screen, as a new object each time.
function useBreathParts(pattern: BreathPattern): BreathParts {
  const { in: inSeconds, out: outSeconds } = pattern
  const { holdFull = 0, holdEmpty = 0 } = pattern

  return useMemo(
    function describeParts() {
      return listBreathParts({
        in: inSeconds,
        holdFull,
        out: outSeconds,
        holdEmpty,
      })
    },
    [inSeconds, holdFull, outSeconds, holdEmpty],
  )
}

// At rest the flower stands open. It folds together as the first breath begins.
// With less motion it stands open all the time.
function useOpenness({ parts, place, isResting }: FlowerOptions) {
  const isMotionReduced = useReducedMotion()
  const [rest] = useState(function createRest() {
    return new Animated.Value(Number(isResting))
  })

  useEffect(
    function openAtRest() {
      const resting = Animated.timing(rest, {
        toValue: Number(isResting),
        duration: SETTLE_MILLISECONDS,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      resting.start()
    },
    [isResting, rest],
  )

  return useMemo(
    function describeFlower() {
      const restOpenness = rest.interpolate({
        inputRange: [0, 1],
        outputRange: [0, RESTING_OPENNESS],
      })

      if (isMotionReduced) {
        return place.interpolate({
          inputRange: [0, 1],
          outputRange: [RESTING_OPENNESS, RESTING_OPENNESS],
        })
      }

      const breathOpenness = place.interpolate(describeOpenness(parts))

      return Animated.add(breathOpenness, restOpenness)
    },
    [isMotionReduced, parts, place, rest],
  )
}

// In for 4 seconds, hold for 7, out for 8: a well-known one for falling asleep.
const CALM_PATTERN: BreathPattern = { in: 4, holdFull: 7, out: 8 }

const RESTING_OPENNESS = 0.86

const FRAMES = {
  sm: { width: 168, height: 168 },
  md: { width: 244, height: 244 },
  lg: { width: 304, height: 304 },
}

const PEARLS = {
  sm: { width: 64, height: 64 },
  md: { width: 80, height: 80 },
  lg: { width: 98, height: 98 },
}

const WORDS = {
  sm: { fontSize: 13, lineHeight: 16 },
  md: { fontSize: 18, lineHeight: 22 },
  lg: { fontSize: 22, lineHeight: 26 },
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'center',
      alignItems: 'center',
    },
    drawing: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    pearl: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 3,
      borderRadius: 999,
      backgroundColor: design.background,
      boxShadow: PEARL_SHADOW,
    },
    pressedPearl: {
      backgroundColor: design.secondary,
    },
    word: {
      color: design.foreground,
      fontWeight: '500',
      letterSpacing: -0.2,
      textAlign: 'center',
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: 999,
    },
  })

  return looks
}

const PEARL_SHADOW =
  '0 6px 18px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.12)'

prepareLooks(describeLooks)
