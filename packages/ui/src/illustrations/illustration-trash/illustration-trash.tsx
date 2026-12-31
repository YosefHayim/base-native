import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSoftShare,
  readSwing,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'
import {
  BIN,
  BIN_RIBS,
  INSIDE,
  LID_DOME,
  LID_HANDLE,
  LID_HANDLE_SHINE,
  LID_SIDE,
  LID_TOP,
  RIM_SIDE,
  RIM_TOP,
  SHADOW,
} from './illustration-trash-outlines'

const LID_MIDDLE = { x: 134, y: 92 }
const BIN_FOOT = { x: 134, y: 196 }

// 0 while the lid is on, 1 while it is held up. It goes up slowly and falls.
function readOpening(seconds: number) {
  const lifts = readSoftShare(seconds, { start: 1.2, end: 2.1 })
  const falls = readShare(seconds, { start: 4.3, end: 4.65 })

  return lifts - falls * falls
}

const liftedLid: Moves = {
  moveX(seconds) {
    return 9 * readOpening(seconds)
  },
  moveY(seconds) {
    const bounce = readJump(seconds, { start: 4.65, end: 4.95, height: 6 })
    const smallBounce = readJump(seconds, { start: 4.95, end: 5.1, height: 2 })

    return bounce + smallBounce - 35 * readOpening(seconds)
  },
  turn(seconds) {
    const looksAround = { start: 2.1, end: 4.2, size: 6, swings: 1.5 }
    const rattle = { start: 4.65, end: 5.6, size: -5, swings: 3 }
    const swing = readSwing(seconds, looksAround) + readSwing(seconds, rattle)

    return 20 * readOpening(seconds) + swing
  },
}

const lidShade: Moves = {
  fade(seconds) {
    return 1 - 0.8 * readOpening(seconds)
  },
}

const thumpedBin: Moves = {
  stretch(seconds) {
    const push = { start: 4.65, end: 5.4, size: -0.025, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

const poppingLid: Moves = {
  moveY(seconds) {
    const pop = readJump(seconds, { start: 0, end: 0.5, height: 26 })
    const bounce = readJump(seconds, { start: 0.5, end: 0.75, height: 6 })

    return pop + bounce
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 16, swings: 2.5 })
  },
}

// The lid stays shut, however hard it is pulled.
const stuckLid: Moves = {
  moveY(seconds) {
    const firstPull = readJump(seconds, { start: 0, end: 0.22, height: 4 })
    const secondPull = readJump(seconds, { start: 0.28, end: 0.5, height: 4 })

    return firstPull + secondPull
  },
}

const shakenBin: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 6, swings: 3.5 })
  },
}

const restingBin: Moves = {}

function TrashPicture({ accent, isDetailed, isRefused }: SceneProps) {
  let answeringLid = poppingLid
  let answeringBin = restingBin

  if (isRefused) {
    answeringLid = stuckLid
    answeringBin = shakenBin
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={answeringBin} pivot={BIN_FOOT} story={thumpedBin}>
        <Drawing>
          <Bin isDetailed={isDetailed} />
        </Drawing>

        <Moving story={lidShade}>
          <Drawing clip={INSIDE}>
            <Glow radiusX={50} radiusY={24} strength={0.6} x={134} y={92} />
          </Drawing>
        </Moving>

        <Moving answer={answeringLid} pivot={LID_MIDDLE} story={liftedLid}>
          <Lid accent={accent} />
        </Moving>
      </Moving>
    </>
  )
}

interface BinProps {
  isDetailed: boolean
}

function Bin({ isDetailed }: BinProps) {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.02, 0.38, 0.5, 0.44, 0.24, -0.02, -0.18, -0.26]}
        path={BIN}
      />

      {isDetailed && (
        <Path
          d={BIN_RIBS}
          stroke={SHADE}
          strokeLinecap="round"
          strokeOpacity={0.09}
          strokeWidth={5}
        />
      )}

      <Surface
        color={design.border}
        direction="across"
        light={[0.2, 0.6, 0.72, 0.6, 0.3, 0.02, -0.16]}
        path={RIM_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.2]} path={RIM_TOP} />
      <Surface
        color={design.border}
        direction="across"
        light={[-0.6, -0.36]}
        path={INSIDE}
      />
    </>
  )
}

interface LidProps {
  accent: string
}

function Lid({ accent }: LidProps) {
  return (
    <Drawing>
      <Surface
        color={accent}
        direction="across"
        light={[0.1, 0.3, 0.2, 0.05, -0.1, -0.2]}
        path={LID_SIDE}
      />
      <Surface color={accent} light={[0.3, 0.08, -0.04]} path={LID_TOP} />
      <Surface
        color={accent}
        direction="across"
        light={[0.32, 0.24, 0.12, 0.02, -0.1]}
        path={LID_DOME}
      />
      <Path {...BENT_BAR} d={LID_HANDLE} stroke={accent} strokeWidth={7} />
      <Path
        {...BENT_BAR}
        d={LID_HANDLE_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.4}
        strokeWidth={1.8}
      />
    </Drawing>
  )
}

const BENT_BAR = { fill: 'none', strokeLinecap: 'round' } as const

// The lid of a bin goes up, there is nothing inside, and it drops back on.
export const trashScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [liftedLid, lidShade, thumpedBin],
  answerMoves: [poppingLid, stuckLid, shakenBin, restingBin],
  Picture: TrashPicture,
}
