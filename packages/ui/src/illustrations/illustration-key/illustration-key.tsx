import { G, Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BOARD_DIP,
  BOARD_FRONT,
  BOARD_SIDE,
  EMPTY_PEG,
  EMPTY_PEG_HEAD,
  EMPTY_PEG_SHINE,
  KEY_BOW,
  KEY_COLLAR,
  KEY_EDGE,
  KEY_STEM,
  PEG,
  PEG_HEAD,
  PEG_SHINE,
  SHADOW,
} from './illustration-key-outlines'
import { GroundShadow, Surface } from './illustration-light'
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

const PEG_TOP = { x: 119, y: 97 }
const BOARD_FOOT = { x: 138, y: 190 }

// The shade falls on the board behind the key, a little lower.
const SHADE_ASIDE = 'translate(7 6)'
const SHADE_PIVOT = { x: 126, y: 103 }

// Someone lifts the key, thinks again, and lets it drop back on its peg.
function readLift(seconds: number) {
  const lift = readSoftShare(seconds, { start: 3.9, end: 4.7 })
  const drop = readShare(seconds, { start: 5.1, end: 5.3 })
  const bounce = readJump(seconds, { start: 5.3, end: 5.5, height: 3 })

  return -9 * (lift - drop * drop) + bounce
}

function readKeySwing(seconds: number) {
  const breeze = { start: 0.9, end: 3.7, size: 11, swings: 3 }
  const landing = { start: 5.3, end: 7.6, size: -13, swings: 3 }
  const tilt = readSoftShare(seconds, { start: 3.9, end: 4.7 })
  const isDropped = readSoftShare(seconds, { start: 5.1, end: 5.4 })
  const swing = readSwing(seconds, breeze) + readSwing(seconds, landing)

  return swing + 7 * (tilt - isDropped)
}

const swingingKey: Moves = { moveY: readLift, turn: readKeySwing }

const jinglingKey: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0, end: 0.3, height: 9 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 24, swings: 3 })
  },
}

// The wrong key: it is shaken hard, and so is its board.
const refusedKey: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 34, swings: 4 })
  },
}

const shakenBoard: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1, size: -5, swings: 3 })
  },
}

const restingBoard: Moves = {}

function KeyPicture({ accent, isDetailed, isRefused }: SceneProps) {
  let answeringKey = jinglingKey
  let answeringBoard = restingBoard

  if (isRefused) {
    answeringKey = refusedKey
    answeringBoard = shakenBoard
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={answeringBoard} pivot={BOARD_FOOT}>
        <Drawing>
          <Board />

          {isDetailed && (
            <>
              <Peg shine={EMPTY_PEG_SHINE} stick={EMPTY_PEG} />
              <PegHead path={EMPTY_PEG_HEAD} />
            </>
          )}
        </Drawing>

        <Moving answer={answeringKey} pivot={SHADE_PIVOT} story={swingingKey}>
          <Drawing>
            <G transform={SHADE_ASIDE}>
              <Path d={KEY_STEM} fill={SHADE} fillOpacity={0.14} />
              <Path d={KEY_BOW} fill={SHADE} fillOpacity={0.14} />
            </G>
          </Drawing>
        </Moving>

        <Drawing>
          <Peg shine={PEG_SHINE} stick={PEG} />
        </Drawing>

        <Moving answer={answeringKey} pivot={PEG_TOP} story={swingingKey}>
          <Drawing>
            <Surface color={accent} light={[0.1, -0.25]} path={KEY_EDGE} />
            <Surface color={accent} light={[0.3, 0.05]} path={KEY_STEM} />
            <Surface color={accent} light={[0.42, 0.12, 0]} path={KEY_BOW} />
            <Surface color={accent} light={[0.5, 0.15]} path={KEY_COLLAR} />
          </Drawing>
        </Moving>

        <Drawing>
          <PegHead path={PEG_HEAD} />
        </Drawing>
      </Moving>
    </>
  )
}

function Board() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        light={[0.42, 0.1, -0.14, -0.32]}
        path={BOARD_SIDE}
      />
      <Surface
        color={design.border}
        light={[0.7, 0.4, 0.12]}
        path={BOARD_FRONT}
      />
      <Path
        d={BOARD_FRONT}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.45}
        strokeWidth={1}
      />
      <Surface color={design.border} light={[-0.04, 0.38]} path={BOARD_DIP} />
    </>
  )
}

interface PegProps {
  stick: string
  shine: string
}

function Peg({ stick, shine }: PegProps) {
  const design = useDesign()

  return (
    <>
      <Path {...ROUND_BAR} d={stick} stroke={design.switchTrack} />
      <Path
        {...ROUND_BAR}
        d={shine}
        stroke={LIGHT}
        strokeOpacity={0.5}
        strokeWidth={2.5}
      />
    </>
  )
}

interface PegHeadProps {
  path: string
}

function PegHead({ path }: PegHeadProps) {
  const design = useDesign()

  return (
    <Surface
      color={design.switchTrack}
      direction="round"
      light={[0.8, 0.25, -0.15]}
      path={path}
    />
  )
}

const ROUND_BAR = { strokeLinecap: 'round', strokeWidth: 8 } as const

// A key hangs on its board next to an empty peg. It swings, is lifted, and
// drops back.
export const keyScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [swingingKey],
  answerMoves: [jinglingKey, refusedKey, shakenBoard, restingBoard],
  Picture: KeyPicture,
}
