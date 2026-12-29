import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useId,
  useMemo,
} from 'react'
import { Animated, StyleSheet } from 'react-native'
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg'

import { ANSWER_SECONDS } from './illustration-clock'
import { type Motion, type Moves, sampleMotion } from './illustration-motion'

// Every scene is drawn on this sheet, whatever size it is shown at.
export const SHEET_WIDTH = 280
export const SHEET_HEIGHT = 224

export interface SceneProps {
  // The one part that carries the meaning, and what is written on it.
  accent: string
  accentInk: string
  isRefused: boolean
  // A small picture leaves out the parts that would only be dust.
  isDetailed: boolean
}

export interface IllustrationScene {
  roundSeconds: number
  // Listed so that a test can check that every move ends where it began.
  storyMoves: readonly Moves[]
  answerMoves: readonly Moves[]
  Picture: (props: SceneProps) => ReactElement
}

interface Stage {
  width: number
  roundSeconds: number
  story: Animated.Value
  answer: Animated.Value
}

interface Point {
  x: number
  y: number
}

interface MovingProps {
  children: ReactNode
  // The point that stays where it is while the part turns or stretches.
  pivot?: Point
  // The tilt of the line that stays where it is while the part stretches.
  hinge?: number
  story?: Moves
  answer?: Moves
}

interface DrawingProps {
  children: ReactNode
  // Only what lies inside this outline is drawn.
  clip?: string
}

interface MovesPlan {
  moves: Moves
  clock: Animated.Value
  seconds: number
  hinge: number
  scale: number
}

interface MotionPlan {
  motion: Motion
  clock: Animated.Value
  seconds: number
}

const STANDS_STILL: Moves = {}
const SHEET_MIDDLE: Point = { x: SHEET_WIDTH / 2, y: SHEET_HEIGHT / 2 }

const sharedStage = createContext<Stage | null>(null)

export const StageProvider = sharedStage.Provider

export function Drawing({ children, clip }: DrawingProps) {
  // A paint address breaks on the colons that useId puts in.
  const clipId = `scene-clip-${useId().replaceAll(':', '')}`
  const viewBox = `0 0 ${SHEET_WIDTH} ${SHEET_HEIGHT}`

  if (clip == null) {
    return (
      <Svg style={looks.sheet} viewBox={viewBox}>
        {children}
      </Svg>
    )
  }

  return (
    <Svg style={looks.sheet} viewBox={viewBox}>
      <Defs>
        <ClipPath id={clipId}>
          <Path d={clip} />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${clipId})`}>{children}</G>
    </Svg>
  )
}

export function Moving({
  children,
  pivot = SHEET_MIDDLE,
  hinge = 0,
  story = STANDS_STILL,
  answer = STANDS_STILL,
}: MovingProps) {
  const stage = useStage()

  const motionLook = useMemo(
    function describeMotion() {
      const scale = stage.width / SHEET_WIDTH

      const storyPlan: MovesPlan = {
        moves: story,
        clock: stage.story,
        seconds: stage.roundSeconds,
        hinge,
        scale,
      }

      const answerPlan: MovesPlan = {
        moves: answer,
        clock: stage.answer,
        seconds: ANSWER_SECONDS,
        hinge,
        scale,
      }

      return {
        opacity: Animated.multiply(readFade(storyPlan), readFade(answerPlan)),
        transform: [
          ...listTransforms(storyPlan),
          ...listTransforms(answerPlan),
        ],
        transformOrigin: writePivot(pivot),
      }
    },
    [answer, hinge, pivot, stage, story],
  )

  return (
    <Animated.View style={[looks.sheet, motionLook]}>{children}</Animated.View>
  )
}

function useStage(): Stage {
  const stage = useContext(sharedStage)

  if (stage == null) {
    throw new Error('a moving part needs an Illustration around it')
  }

  return stage
}

function writePivot(pivot: Point): string {
  const across = (pivot.x / SHEET_WIDTH) * 100
  const down = (pivot.y / SHEET_HEIGHT) * 100

  return `${across}% ${down}%`
}

function staysVisible() {
  return 1
}

function readFade({ moves, clock, seconds }: MovesPlan) {
  const { fade = staysVisible } = moves

  return follow({ motion: fade, clock, seconds })
}

function listTransforms({ moves, clock, seconds, hinge, scale }: MovesPlan) {
  const { moveX, moveY, turn, stretch } = moves
  const transforms = []

  if (moveX != null) {
    const across = follow({ motion: moveX, clock, seconds })

    transforms.push({ translateX: Animated.multiply(across, scale) })
  }

  if (moveY != null) {
    const down = follow({ motion: moveY, clock, seconds })

    transforms.push({ translateY: Animated.multiply(down, scale) })
  }

  if (turn != null) {
    transforms.push({ rotate: followTurn({ motion: turn, clock, seconds }) })
  }

  if (stretch != null) {
    transforms.push(
      { rotate: `${hinge}deg` },
      { scaleY: follow({ motion: stretch, clock, seconds }) },
      { rotate: `${-hinge}deg` },
    )
  }

  return transforms
}

function follow({ motion, clock, seconds }: MotionPlan) {
  const { shares, amounts } = sampleMotion(motion, seconds)

  return clock.interpolate({ inputRange: shares, outputRange: amounts })
}

function followTurn({ motion, clock, seconds }: MotionPlan) {
  const { shares, amounts } = sampleMotion(motion, seconds)

  const turns = amounts.map(function writeTurn(amount) {
    return `${amount.toFixed(3)}deg`
  })

  return clock.interpolate({ inputRange: shares, outputRange: turns })
}

const looks = StyleSheet.create({
  sheet: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
})
