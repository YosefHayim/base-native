import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'
import { useDesign } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useSpring } from '../../hooks/use-spring'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'

interface ProgressRingProps {
  // From 0 to 100, or null while nobody knows.
  percent: number | null
}

interface ArcProps {
  color: string
  // Both are shares of the ring, clockwise from the top.
  from: number
  length: number
}

export const RING_SIDE = 44

export function ProgressRing({ percent }: ProgressRingProps) {
  if (percent == null) {
    return <TurningRing />
  }

  return <FillingRing percent={percent} />
}

function FillingRing({ percent }: { percent: number }) {
  const design = useDesign()
  const shownPercent = useSpring(percent, 'back')
  const share = Math.min(1, Math.max(0, shownPercent / 100))

  return (
    <RingDrawing>
      <Arc color={design.border} from={0} length={1} />
      {share > 0 && <Arc color={design.primaryInk} from={0} length={share} />}
    </RingDrawing>
  )
}

function TurningRing() {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  let stops = turn

  if (isMotionReduced) {
    stops = calmTurn
  }

  return (
    <EndlessMove stops={stops} style={styles.ring}>
      <RingDrawing>
        <Arc color={design.border} from={0} length={1} />
        <Arc color={design.primaryInk} from={0} length={0.28} />
      </RingDrawing>
    </EndlessMove>
  )
}

// It holds as far as the job had come. The rest lies in loose pieces.
export function BrokenRing({ percent }: { percent: number }) {
  const design = useDesign()
  const brokeAt = Math.min(0.8, Math.max(0.12, percent / 100))
  const pieceCount = Math.max(2, Math.round((1 - brokeAt) * PIECES_AROUND))
  const pieceStep = (1 - brokeAt) / pieceCount
  const pieces = Array.from(
    { length: pieceCount },
    function placePiece(_empty, piece) {
      return brokeAt + pieceStep * (piece + 0.5)
    },
  )

  return (
    <RingDrawing>
      <Arc color={design.destructiveInk} from={0} length={brokeAt} />
      {pieces.map(function drawPiece(from) {
        return (
          <Arc
            color={design.destructiveInk}
            from={from}
            key={from}
            length={PIECE_LENGTH}
          />
        )
      })}
    </RingDrawing>
  )
}

function RingDrawing({ children }: { children: ReactNode }) {
  const middle = RING_SIDE / 2

  return (
    <Svg height={RING_SIDE} style={styles.ring} width={RING_SIDE}>
      <G transform={`rotate(-90 ${middle} ${middle})`}>{children}</G>
    </Svg>
  )
}

function Arc({ color, from, length }: ArcProps) {
  return (
    <Circle
      cx={RING_SIDE / 2}
      cy={RING_SIDE / 2}
      fill="none"
      r={RADIUS}
      stroke={color}
      strokeDasharray={[length * AROUND, AROUND]}
      strokeDashoffset={-from * AROUND}
      strokeLinecap="round"
      strokeWidth={THICKNESS}
    />
  )
}

const THICKNESS = 3
const RADIUS = (RING_SIDE - THICKNESS) / 2
const AROUND = 2 * Math.PI * RADIUS
const PIECES_AROUND = 16
// Almost nothing, because the round ends of the line make a dot of it.
const PIECE_LENGTH = 0.001

const turn: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: 1100 },
]

const calmTurn: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: 4000 },
]

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_SIDE,
    height: RING_SIDE,
  },
})
