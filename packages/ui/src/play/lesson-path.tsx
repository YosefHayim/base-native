import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'

import { useIsRightToLeft } from '../charts/chart-axis'
import { useDesign } from '../design/design-provider'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { LessonPathStop } from './lesson-path-stop'
import {
  drawHillRing,
  drawTrail,
  isOnStartSide,
  type LessonStep,
  type LessonStepState,
  placeStop,
  readStepState,
  readTrailPoint,
  STEP_HEIGHT,
} from './lesson-path-trail'

export type {
  LessonStep,
  LessonStepKind,
  LessonStepState,
} from './lesson-path-trail'

interface LessonPathProps {
  label: string
  steps: readonly LessonStep[]
  doneCount: number
  onStepPress?: (id: string) => void
  startLabel?: string
  describeStep?: (step: LessonStep, state: LessonStepState) => string
  style?: StyleProp<ViewStyle>
}

interface TrailProps {
  steps: readonly LessonStep[]
  walked: number
  width: number
  isWalking: boolean
}

interface HillsProps {
  steps: readonly LessonStep[]
  width: number
}

interface LessonPathWords {
  start: string
  doneStep: (stepName: string) => string
  nextStep: (stepName: string) => string
  lockedStep: (stepName: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    lessonPath: LessonPathWords
  }
}

const englishWords = {
  start: 'Start',
  // Only heard, with a screen reader.
  doneStep(stepName: string) {
    return `${stepName}, done`
  },
  nextStep(stepName: string) {
    return `${stepName}, next`
  },
  lockedStep(stepName: string) {
    return `${stepName}, locked`
  },
}

export function LessonPath({
  label,
  steps,
  doneCount,
  onStepPress,
  startLabel,
  describeStep: ownDescribeStep,
  style,
}: LessonPathProps) {
  const words = useWords('lessonPath', englishWords, { start: startLabel })
  const isRightToLeft = useIsRightToLeft()
  const [width, setWidth] = useState(EXPECTED_WIDTH)

  // The way goes from stop to stop, so it ends one short of their number.
  const target = Math.max(Math.min(doneCount, steps.length - 1), 0)
  const walked = useWalk(target)
  const isWalking = walked != target

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function describeStep(step: LessonStep, state: LessonStepState): string {
    if (ownDescribeStep != null) {
      return ownDescribeStep(step, state)
    }

    return describeStepWithWords(step, state, words)
  }

  function drawStop(step: LessonStep, index: number) {
    let state = readStepState(index, doneCount)

    // The next stop opens when the walk has reached it.
    if (isWalking && state == 'current' && walked < target) {
      state = 'locked'
    }

    let handlePress: (() => void) | undefined

    if (onStepPress != null) {
      handlePress = function pressStep() {
        onStepPress(step.id)
      }
    }

    return (
      <LessonPathStop
        index={index}
        key={step.id}
        onPress={handlePress}
        spokenLabel={describeStep(step, readStepState(index, doneCount))}
        startLabel={words.start}
        state={state}
        step={step}
        width={width}
      />
    )
  }

  return (
    <View
      aria-label={label}
      onLayout={measureWidth}
      role="list"
      style={[looks.frame, { height: steps.length * STEP_HEIGHT }, style]}
    >
      <View
        aria-hidden
        pointerEvents="none"
        style={[looks.drawing, isRightToLeft && looks.mirrored]}
      >
        <Svg height={steps.length * STEP_HEIGHT} width={width}>
          <Hills steps={steps} width={width} />
          <Trail
            isWalking={isWalking}
            steps={steps}
            walked={walked}
            width={width}
          />
        </Svg>
      </View>

      {steps.map(drawStop)}
    </View>
  )
}

function Trail({ steps, walked, width, isWalking }: TrailProps) {
  const design = useDesign()
  const lastStop = steps.length - 1
  const walker = readTrailPoint(walked, width)

  return (
    <G fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path
        d={drawTrail({ from: walked, to: lastStop, width })}
        stroke={design.switchTrack}
        strokeDasharray="0.1 8"
        strokeWidth={3}
      />
      <Path
        d={drawTrail({ from: 0, to: walked, width })}
        stroke={design.primary}
        strokeWidth={3}
      />
      {isWalking && (
        <Circle
          cx={walker.x}
          cy={walker.y}
          fill={design.primary}
          r={7}
          stroke={design.background}
          strokeWidth={2.5}
        />
      )}
    </G>
  )
}

// Height lines of a map around every test and reward: these are the summits of
// the way. They lie under the words, so they stay very quiet.
function Hills({ steps, width }: HillsProps) {
  const design = useDesign()

  return (
    <G fill="none" stroke={design.border} strokeWidth={1}>
      {steps.map(function drawHill(step, index) {
        const stepBefore = steps[index - 1]

        // Height lines never cross on a map, so two summits in a row share one.
        if (isSummit(step) == false || isSummit(stepBefore)) {
          return null
        }

        const stop = placeStop(index, width)
        let center = { ...stop, x: stop.x + width * 0.1 }

        if (isOnStartSide(index)) {
          center = { ...stop, x: stop.x - width * 0.02 }
        }

        return HILL_SHARES.map(function drawRing(share) {
          const ring = drawHillRing({
            center,
            radius: HILL_RADIUS,
            seed: index + 1,
            share,
          })

          return (
            <Path d={ring} key={`${step.id}-${share}`} opacity={1.15 - share} />
          )
        })
      })}
    </G>
  )
}

function isSummit(step: LessonStep | undefined): boolean {
  return step?.kind == 'test' || step?.kind == 'reward'
}

const EXPECTED_WIDTH = 292
const HILL_RADIUS = 88
const HILL_SHARES = [0.3, 0.45, 0.6, 0.75, 0.9, 1.05]
const WALK_MILLISECONDS = 1100

// Walks along the trail to the new stop, from wherever the walk is now.
function useWalk(target: number): number {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [walked, setWalked] = useState(target)
  const reached = useRef(target)

  useEffect(
    function walkToTarget() {
      if (isMotionReduced || reached.current == target) {
        reached.current = target
        setWalked(target)
        return
      }

      const way = new Animated.Value(reached.current)

      way.addListener(function takeStep({ value }) {
        reached.current = value
        setWalked(value)
      })

      const walk = Animated.timing(way, {
        toValue: target,
        duration: WALK_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      walk.start(function arrive({ finished }) {
        if (finished) {
          reached.current = target
          setWalked(target)
        }
      })

      return function stopWalk() {
        way.removeAllListeners()
        walk.stop()
      }
    },
    [isMotionReduced, target, timeScale],
  )

  return walked
}

function describeStepWithWords(
  step: LessonStep,
  state: LessonStepState,
  words: LessonPathWords,
): string {
  const names = [step.label]

  if (step.description != null) {
    names.push(step.description)
  }

  const stepName = names.join(', ')

  switch (state) {
    case 'done':
      return words.doneStep(stepName)

    case 'current':
      return words.nextStep(stepName)

    case 'locked':
      return words.lockedStep(stepName)
  }
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
  drawing: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})
