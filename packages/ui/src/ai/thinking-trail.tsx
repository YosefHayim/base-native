import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark } from '../icons/marks'
import { ShimmerText } from '../motion/shimmer-text'
import { useMovingNumber } from './thinking-trail-sign'
import {
  measureStack,
  pickStackPlace,
  readHeadingHeight,
  type ThinkingStep,
  ThinkingTrailStep,
} from './thinking-trail-step'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    thinkingTrail: ThinkingTrailWords
  }
}

interface ThinkingTrailWords {
  stepCount: (count: number) => string
  working: string
  failed: string
  waiting: string
}

const englishWords = {
  stepCount(count: number) {
    if (count == 1) {
      return '1 step'
    }

    return `${count} steps`
  },
  working: 'Working',
  failed: 'Failed',
  // Only heard, with a screen reader.
  waiting: 'Waiting',
}

export type { ThinkingStepKind, ThinkingStepState } from './thinking-trail-sign'
export type { ThinkingStep } from './thinking-trail-step'

type TrailProgress = 'working' | 'finished' | 'stopped'

interface ThinkingTrailProps {
  steps: readonly ThinkingStep[]
  busy?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  doneLabel?: string
  workingLabel?: string
  waitingLabel?: string
  failedLabel?: string
  style?: StyleProp<ViewStyle>
}

interface TrailHeadingProps {
  steps: readonly ThinkingStep[]
  progress: TrailProgress
  isOpen: boolean
  doneLabel: string
  workingLabel: string
}

export function ThinkingTrail({
  steps,
  busy: isBusy = false,
  open,
  defaultOpen,
  onOpenChange,
  doneLabel,
  workingLabel,
  waitingLabel,
  failedLabel,
  style,
}: ThinkingTrailProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const words = useWords('thinkingTrail', englishWords, {
    working: workingLabel,
    waiting: waitingLabel,
    failed: failedLabel,
  })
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

  const startedSteps = steps.filter(function hasStarted(step) {
    return step.state != 'waiting'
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

  function handlePress() {
    clearTimeout(foldTimer.current)
    changeOpen(isOpen == false)
  }

  function rememberShown() {
    setHasBeenShown(true)
  }

  function pickHeadingLook({ pressed }: PressableStateCallbackType) {
    return [looks.heading, pressed && looks.headingPressed]
  }

  function showStep(step: ThinkingStep, stepPosition: number) {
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
  }

  // The signs of the steps fly into this room when the trail folds.
  const signRoomLook = {
    width: openness.interpolate({
      inputRange: [0, 1],
      outputRange: [measureStack(startedSteps.length), 0],
    }),
    marginEnd: openness.interpolate({
      inputRange: [0, 1],
      outputRange: [STACK_GAP, 0],
    }),
  }
  const chevronTurn = openness.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })
  const chevronLook = { transform: [{ rotate: chevronTurn }] }
  const headingGapLook = {
    height: openness.interpolate({
      inputRange: [0, 1],
      outputRange: [0, HEADING_GAP],
    }),
  }

  return (
    <View onLayout={rememberShown} style={[looks.frame, style]}>
      <View style={looks.headingPlace}>
        <Pressable
          accessibilityRole="button"
          aria-expanded={isOpen}
          onPress={handlePress}
          style={pickHeadingLook}
        >
          <Animated.View style={signRoomLook} />

          <TrailHeading
            doneLabel={doneHeading}
            isOpen={isOpen}
            progress={progress}
            steps={steps}
            workingLabel={words.working}
          />

          <Animated.View style={chevronLook}>
            <ChevronDownMark color={design.mutedForeground} size={14} />
          </Animated.View>
        </Pressable>
      </View>

      <Animated.View style={headingGapLook} />

      <View aria-hidden={isOpen == false} inert={isOpen == false} role="list">
        {steps.map(showStep)}
      </View>
    </View>
  )
}

function TrailHeading({
  steps,
  progress,
  isOpen,
  doneLabel,
  workingLabel,
}: TrailHeadingProps) {
  const looks = useLooks(describeLooks)
  const runningStep = steps.find(function isRunning(step) {
    return step.state == 'running'
  })

  if (progress != 'working') {
    return (
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={looks.headingWords}
      >
        {doneLabel}
      </Text>
    )
  }

  if (runningStep == null) {
    return <ShimmerText size="sm">{workingLabel}</ShimmerText>
  }

  // The open trail already shows the light on the running step itself.
  if (isOpen) {
    return (
      <Text numberOfLines={1} style={looks.headingWords}>
        {workingLabel}
      </Text>
    )
  }

  return (
    <View style={looks.headingLight}>
      <ShimmerText size="sm">{runningStep.title}</ShimmerText>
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

const FOLD_MILLISECONDS = 560
const PAUSE_BEFORE_FOLD_MILLISECONDS = 900
const STACK_GAP = 6
const HEADING_GAP = 8

// Room between the words and the ring that shows keyboard focus.
const HEADING_EDGE = 6

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    headingPlace: {
      alignItems: 'flex-start',
      marginHorizontal: -HEADING_EDGE,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      minHeight: readHeadingHeight(design),
      paddingHorizontal: HEADING_EDGE,
      borderRadius: design.radiusMedium,
    },
    headingPressed: {
      opacity: 0.6,
    },
    headingWords: {
      flexShrink: 1,
      marginEnd: 4,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    // The light cannot shorten its words, so a second line is cut off.
    headingLight: {
      flexShrink: 1,
      height: design.labelSize * 1.5,
      marginEnd: 4,
      overflow: 'hidden',
    },
  })

  return looks
}

prepareLooks(describeLooks)
