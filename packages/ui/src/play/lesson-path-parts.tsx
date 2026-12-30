// How a lesson path works. How its way is drawn is in lesson-path.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'

import type { SomeWords } from '../design/language'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { LessonPathStop } from './lesson-path-stop'
import {
  type LessonStep,
  type LessonStepState,
  readStepState,
  STEP_HEIGHT,
} from './lesson-path-trail'
import { englishWords, type LessonPathWords } from './lesson-path-words'

export interface LessonPathProps {
  label: string
  steps: readonly LessonStep[]
  doneCount: number
  onStepPress?: (id: string) => void
  words?: SomeWords<LessonPathWords>
  style?: StyleProp<ViewStyle>
}

interface LessonPathRootProps extends LessonPathProps {
  frameStyle: StyleProp<ViewStyle>
  drawingStyle: StyleProp<ViewStyle>
  // For a language that is read from right to left.
  mirroredStyle: StyleProp<ViewStyle>
  // What is drawn behind the stops.
  children: ReactNode
}

interface SharedPathState {
  steps: readonly LessonStep[]
  // How far along the way the walk has come, counted in stops.
  walked: number
  width: number
  isWalking: boolean
}

const SharedLessonPath = createContext<SharedPathState | null>(null)

export function useLessonPath() {
  const path = useContext(SharedLessonPath)

  if (path == null) {
    throw new Error('A part of a lesson path has to lie inside LessonPathRoot.')
  }

  return path
}

const EXPECTED_WIDTH = 292
const WALK_MILLISECONDS = 1100

export function LessonPathRoot({
  label,
  steps,
  doneCount,
  onStepPress,
  words: passedWords,
  style,
  frameStyle,
  drawingStyle,
  mirroredStyle,
  children,
}: LessonPathRootProps) {
  const words = useWords('lessonPath', englishWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(EXPECTED_WIDTH)

  // The way goes from stop to stop, so it ends one short of their number.
  const target = Math.max(Math.min(doneCount, steps.length - 1), 0)
  const walked = useWalk(target)
  const isWalking = walked != target

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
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
        spokenLabel={describeStep(step, readStepState(index, doneCount), words)}
        startLabel={words.start}
        state={state}
        step={step}
        width={width}
      />
    )
  }

  const path = { steps, walked, width, isWalking }

  return (
    <View
      aria-label={label}
      onLayout={measureWidth}
      role="list"
      style={[frameStyle, { height: steps.length * STEP_HEIGHT }, style]}
    >
      <View
        aria-hidden
        pointerEvents="none"
        style={[drawingStyle, isRightToLeft && mirroredStyle]}
      >
        <Svg height={steps.length * STEP_HEIGHT} width={width}>
          <SharedLessonPath value={path}>{children}</SharedLessonPath>
        </Svg>
      </View>

      {steps.map(drawStop)}
    </View>
  )
}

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

function describeStep(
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
