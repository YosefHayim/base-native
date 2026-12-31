import Svg, { Path } from 'react-native-svg'
import { mixAmounts, useGlide } from '../../hooks/use-glide'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'

interface PlayPauseMarkProps {
  playing: boolean
  // Playing was asked for, and the sound is still on its way.
  busy?: boolean
  color: string
  side: number
}

interface LoadingMarkProps {
  color: string
  side: number
}

const TURN: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: 900 },
]
const CALM_TURN: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: 3000 },
]

interface TrackMarkProps {
  direction: 'back' | 'forward'
  color: string
  side: number
}

// Four corners of the left half and four of the right half, x before y. The
// two halves of the triangle straighten up into the two bars.
const PLAY_CORNERS = [
  8, 5.5, 13.6, 8.9, 13.6, 15.1, 8, 18.5, 13.4, 8.8, 18.7, 12, 18.7, 12, 13.4,
  15.2,
]
const PAUSE_CORNERS = [
  7, 5.5, 9.6, 5.5, 9.6, 18.5, 7, 18.5, 14.4, 5.5, 17, 5.5, 17, 18.5, 14.4,
  18.5,
]

export function PlayPauseMark({
  playing,
  busy = false,
  color,
  side,
}: PlayPauseMarkProps) {
  const target = pickCorners(playing)
  const corners = useGlide({ start: target, target, mix: mixAmounts })

  if (playing && busy) {
    return <LoadingMark color={color} side={side} />
  }

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path
        d={`${drawHalf(corners.slice(0, 8))} ${drawHalf(corners.slice(8))}`}
        fill={color}
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={1.8}
      />
    </Svg>
  )
}

// As large as the mark it stands in for, so nothing moves.
export function LoadingMark({ color, side }: LoadingMarkProps) {
  const isMotionReduced = useReducedMotion()
  let stops = TURN

  if (isMotionReduced) {
    stops = CALM_TURN
  }

  return (
    <EndlessMove stops={stops} style={{ width: side, height: side }}>
      <Svg height={side} viewBox="0 0 24 24" width={side}>
        <Path
          d="M12 4.5A7.5 7.5 0 1 1 4.5 12"
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={2.4}
        />
      </Svg>
    </EndlessMove>
  )
}

function pickCorners(playing: boolean): readonly number[] {
  if (playing) {
    return PAUSE_CORNERS
  }

  return PLAY_CORNERS
}

function drawHalf(corners: readonly number[]): string {
  const [topX, topY, sideX, sideY, lowX, lowY, endX, endY] = corners

  return `M${topX} ${topY}L${sideX} ${sideY}L${lowX} ${lowY}L${endX} ${endY}Z`
}

export function TrackMark({ direction, color, side }: TrackMarkProps) {
  let outline = 'M6.2 6.4L14.8 12L6.2 17.6ZM18 6V18'

  if (direction == 'back') {
    outline = 'M17.8 6.4L9.2 12L17.8 17.6ZM6 6V18'
  }

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path
        d={outline}
        fill={color}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </Svg>
  )
}

// An open ring with its arrow head: around it goes the number of seconds.
export function SkipMark({ direction, color, side }: TrackMarkProps) {
  let outline =
    'M16 5.2A11.2 11.2 0 1 0 26.2 11.8M16 5.2L19.6 1.9M16 5.2L19.6 8.5'

  if (direction == 'forward') {
    outline = 'M16 5.2A11.2 11.2 0 1 1 5.8 11.8M16 5.2L12.4 1.9M16 5.2L12.4 8.5'
  }

  return (
    <Svg height={side} viewBox="0 0 32 32" width={side}>
      <Path
        d={outline}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </Svg>
  )
}
