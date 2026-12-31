import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'
import {
  BACK_BOARD,
  BACK_LEG,
  BARREL,
  BOARD,
  BULL,
  DART_SHADE,
  FRONT_LEGS,
  GRIP,
  LEDGE_FRONT,
  LEDGE_SIDE,
  LEDGE_TOP,
  LOWER_FLIGHT,
  MIDDLE_FLIGHT,
  NEEDLE,
  RING,
  SHADOW,
  SHAFT,
  SMALL_RING,
  UPPER_FLIGHT,
  WIDE_RING,
} from './illustration-target-outlines'

const DART_TIP = { x: 146, y: 112 }
const BOARD_FOOT = { x: 142, y: 178 }

const HITS_AT = 5.3

// How far the dart is from the board, along its own line.
function readDistance(seconds: number) {
  const pulled = readSoftShare(seconds, { start: 1.8, end: 3 })
  const drawnBack = readSoftShare(seconds, { start: 4.4, end: 5 })
  const thrown = readShare(seconds, { start: 5.12, end: HITS_AT })

  return (26 * pulled + 8 * drawnBack) * (1 - thrown)
}

const thrownDart: Moves = {
  moveX(seconds) {
    return -0.8 * readDistance(seconds)
  },
  moveY(seconds) {
    const aiming = { start: 2.8, end: 5, size: 3, swings: 2 }

    return -0.6 * readDistance(seconds) + readSwing(seconds, aiming)
  },
}

const quiveringDart: Moves = {
  turn(seconds) {
    const hit = { start: HITS_AT, end: 6.6, size: 6, swings: 6 }

    return readSwing(seconds, hit)
  },
}

const comingShade: Moves = {
  fade(seconds) {
    const leaves = readShare(seconds, { start: 1.8, end: 2.6 })
    const returns = readShare(seconds, { start: 5.16, end: HITS_AT })

    return 1 - leaves + returns
  },
}

const hitBoard: Moves = {
  turn(seconds) {
    const push = { start: HITS_AT, end: 6.5, size: 1.6, swings: 2 }

    return readSwing(seconds, push)
  },
}

const nudgedBoard: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 4, swings: 2.5 })
  },
}

const nudgedDart: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 9, swings: 6 })
  },
}

// The dart loses its hold, hangs down, and is pushed back up.
const slippingDart: Moves = {
  turn(seconds) {
    const hangs = readVisit(seconds, {
      leaves: { start: 0, end: 0.24 },
      returns: { start: 0.8, end: 1.15 },
    })

    const swaying = { start: 0.24, end: 0.8, size: -8, swings: 1.5 }

    return -46 * hangs + readSwing(seconds, swaying)
  },
}

const leavingShade: Moves = {
  fade(seconds) {
    const isGone = readVisit(seconds, {
      leaves: { start: 0, end: 0.16 },
      returns: { start: 0.95, end: 1.15 },
    })

    return 1 - isGone
  },
}

const STAYS_THERE: Moves = {}

function TargetPicture({ accent, isDetailed, isRefused }: SceneProps) {
  let answeringDart = nudgedDart
  let answeringShade = STAYS_THERE

  if (isRefused) {
    answeringDart = slippingDart
    answeringShade = leavingShade
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={nudgedBoard} pivot={BOARD_FOOT} story={hitBoard}>
        <Drawing>
          <Board />
        </Drawing>

        <Moving answer={answeringShade} story={comingShade}>
          <DartShade />
        </Moving>

        <Moving answer={answeringDart} pivot={DART_TIP} story={quiveringDart}>
          <Moving story={thrownDart}>
            <Dart accent={accent} isDetailed={isDetailed} />
          </Moving>
        </Moving>
      </Moving>
    </>
  )
}

function Board() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[-0.3, -0.42]} path={BACK_LEG} />
      <Surface color={design.border} light={[0.1, -0.2]} path={FRONT_LEGS} />
      <Surface
        color={design.border}
        light={[0.1, -0.14, -0.34]}
        path={BACK_BOARD}
      />
      <Surface color={design.border} light={[0.8, 0.4]} path={BOARD} />
      <Surface
        color={design.switchTrack}
        light={[0.1, -0.04]}
        path={WIDE_RING}
      />
      <Surface color={design.border} light={[0.8, 0.4]} path={RING} />
      <Surface
        color={design.switchTrack}
        light={[0.1, -0.04]}
        path={SMALL_RING}
      />
      <Surface color={design.ring} light={[0.1, -0.1]} path={BULL} />
      <Path
        d={BOARD}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.4}
        strokeWidth={1}
      />
      <Surface color={design.border} light={[0.76, 0.4]} path={LEDGE_TOP} />
      <Surface color={design.border} light={[0.5, 0.16]} path={LEDGE_FRONT} />
      <Surface color={design.border} light={[-0.14, -0.28]} path={LEDGE_SIDE} />
    </>
  )
}

// Not every phone can blur a drawing, so the edge is built from thin layers.
function DartShade() {
  return (
    <Drawing>
      {SHADE_WIDTHS.map(function insertLine(width) {
        return (
          <Path
            key={width}
            d={DART_SHADE}
            fill="none"
            stroke={SHADE}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.05}
            strokeWidth={width}
          />
        )
      })}
    </Drawing>
  )
}

interface DartProps {
  accent: string
  isDetailed: boolean
}

function Dart({ accent, isDetailed }: DartProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.ring} light={[0.4, -0.1]} path={NEEDLE} />
      <Surface color={accent} light={[0.3, 0]} path={SHAFT} />
      <Surface
        color={accent}
        direction="down"
        light={[0.46, 0.2, 0, -0.1]}
        path={BARREL}
      />

      {isDetailed && (
        <Path d={GRIP} stroke={LIGHT} strokeOpacity={0.35} strokeWidth={1.2} />
      )}

      <Surface color={accent} light={[0.06, -0.1]} path={LOWER_FLIGHT} />
      <Surface color={accent} light={[0.5, 0.24]} path={UPPER_FLIGHT} />
      <Surface color={accent} light={[0.2, 0.08]} path={MIDDLE_FLIGHT} />
    </Drawing>
  )
}

const SHADE_WIDTHS = [8, 6.6, 5.2, 3.8, 2.4]

// A dart is pulled out of a board, takes aim, and hits the middle again.
export const targetScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [thrownDart, quiveringDart, comingShade, hitBoard],
  answerMoves: [nudgedBoard, nudgedDart, slippingDart, leavingShade],
  Picture: TargetPicture,
}
