// How a thinking trail works. How it looks is in thinking-trail.tsx.
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { useMovingNumber } from './thinking-trail-sign'
import {
  measureStack,
  pickStackPlace,
  type ThinkingStep,
  ThinkingTrailStep,
} from './thinking-trail-step'
import {
  englishThinkingTrailWords,
  type ThinkingTrailWords,
} from './thinking-trail-words'

export type TrailProgress = 'working' | 'finished' | 'stopped'

export interface ThinkingTrailProps {
  steps: readonly ThinkingStep[]
  busy?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  doneLabel?: string
  words?: SomeWords<ThinkingTrailWords>
  style?: StyleProp<ViewStyle>
}

export type ThinkingTrailState = ReturnType<typeof useThinkingTrail>

interface TrailBoxProps {
  trail: ThinkingTrailState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface TrailPressProps {
  trail: ThinkingTrailState
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface TrailSignRoomProps {
  trail: ThinkingTrailState
  // Between the signs and the words.
  gap: number
}

interface TrailChevronProps {
  trail: ThinkingTrailState
  children: ReactNode
}

interface TrailHeadingGapProps {
  trail: ThinkingTrailState
  height: number
}

interface TrailStepsProps {
  trail: ThinkingTrailState
}

const FOLD_MILLISECONDS = 560
const PAUSE_BEFORE_FOLD_MILLISECONDS = 900

export function useThinkingTrail({
  steps,
  busy: isBusy = false,
  open,
  defaultOpen,
  onOpenChange,
  doneLabel,
  words: passedWords,
}: ThinkingTrailProps) {
  const words = useWords(
    'thinkingTrail',
    englishThinkingTrailWords,
    passedWords,
  )
  const doneHeading = doneLabel ?? words.stepCount(steps.length)
  const progress = readTrailProgress(steps, isBusy)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen ?? progress != 'finished',
    onOpenChange,
  )
  const [hasBeenShown, setHasBeenShown] = useState(false)
  const lastProgress = useRef(progress)
  const foldTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const openness = useMovingNumber({
    start: Number(isOpen),
    target: Number(isOpen),
    milliseconds: FOLD_MILLISECONDS,
    // A height cannot move on the native driver.
    useNativeDriver: false,
  })

  const showTrail = useEffectEvent(function showTrail(isShown: boolean) {
    if (isShown != isOpen) {
      changeOpen(isShown)
    }
  })

  useEffect(
    function followWork() {
      if (progress == lastProgress.current) {
        return
      }

      lastProgress.current = progress

      if (progress == 'working') {
        showTrail(true)
      }

      if (progress == 'finished') {
        foldTimer.current = setTimeout(function foldTrail() {
          showTrail(false)
        }, PAUSE_BEFORE_FOLD_MILLISECONDS)
      }

      return function forgetFold() {
        clearTimeout(foldTimer.current)
      }
    },
    [progress],
  )

  function toggle() {
    clearTimeout(foldTimer.current)
    changeOpen(isOpen == false)
  }

  function rememberShown() {
    setHasBeenShown(true)
  }

  return {
    words,
    steps,
    doneHeading,
    progress,
    isOpen,
    hasBeenShown,
    openness,
    toggle,
    rememberShown,
  }
}

export function TrailBox({ trail, style, children }: TrailBoxProps) {
  return (
    <View onLayout={trail.rememberShown} style={style}>
      {children}
    </View>
  )
}

// A press folds the trail, or opens it again.
export function TrailPress({
  trail,
  style,
  pressedStyle,
  children,
}: TrailPressProps) {
  function pickHeadingLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={trail.isOpen}
      onPress={trail.toggle}
      style={pickHeadingLook}
    >
      {children}
    </Pressable>
  )
}

// The signs of the steps fly into this room when the trail folds.
export function TrailSignRoom({ trail, gap }: TrailSignRoomProps) {
  const startedSteps = trail.steps.filter(function hasStarted(step) {
    return step.state != 'waiting'
  })
  const signRoomLook = {
    width: trail.openness.interpolate({
      inputRange: [0, 1],
      outputRange: [measureStack(startedSteps.length), 0],
    }),
    marginEnd: trail.openness.interpolate({
      inputRange: [0, 1],
      outputRange: [gap, 0],
    }),
  }

  return <Animated.View style={signRoomLook} />
}

// Turns half round while the trail opens.
export function TrailChevron({ trail, children }: TrailChevronProps) {
  const chevronTurn = trail.openness.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return (
    <Animated.View style={{ transform: [{ rotate: chevronTurn }] }}>
      {children}
    </Animated.View>
  )
}

export function TrailHeadingGap({ trail, height }: TrailHeadingGapProps) {
  const shownHeight = trail.openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height],
  })

  return <Animated.View style={{ height: shownHeight }} />
}

export function TrailSteps({ trail }: TrailStepsProps) {
  const { words, steps, isOpen, hasBeenShown, openness } = trail

  return (
    <View aria-hidden={isOpen == false} inert={isOpen == false} role="list">
      {steps.map(function showStep(step, stepPosition) {
        return (
          <ThinkingTrailStep
            failedLabel={words.failed}
            isLast={stepPosition == steps.length - 1}
            isNew={hasBeenShown}
            isOpen={isOpen}
            key={step.id}
            openness={openness}
            stackPlace={pickStackPlace(stepPosition)}
            step={step}
            waitingLabel={words.waiting}
          />
        )
      })}
    </View>
  )
}

export function readTrailProgress(
  steps: readonly ThinkingStep[],
  isBusy: boolean,
): TrailProgress {
  const lastStep = steps.at(-1)
  const hasOpenStep = steps.some(function isOpenStep(step) {
    return step.state == 'waiting' || step.state == 'running'
  })

  if (isBusy || hasOpenStep || lastStep == null) {
    return 'working'
  }

  if (lastStep.state == 'failed') {
    return 'stopped'
  }

  return 'finished'
}
