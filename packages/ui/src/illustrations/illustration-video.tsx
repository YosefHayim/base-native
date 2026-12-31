import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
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
import {
  BOARD,
  BOARD_EDGE,
  FIELDS,
  LOW_STICK,
  LOW_STRIPES,
  PIN,
  SHADOW,
  STICK,
  STICK_EDGE,
  STICK_STRIPES,
  WORDS,
} from './illustration-video-outlines'

const HINGE = { x: 81.6, y: 79.6 }
const BOARD_FOOT = { x: 128, y: 172 }

// How far the stick turns from open to shut.
const SHUT = 20

// It opens a little wider, claps shut, and slowly opens again.
const clappingStick: Moves = {
  turn(seconds) {
    const swingsOut = readSoftShare(seconds, { start: 1.6, end: 2.5 })
    const falls = readShare(seconds, { start: 2.8, end: 2.98 })
    const opens = readSoftShare(seconds, { start: 4, end: 5.4 })
    const bounce = readJump(seconds, { start: 2.98, end: 3.16, height: 3.5 })

    return (SHUT + 9) * falls * falls - 9 * swingsOut - SHUT * opens + bounce
  },
}

const joltedBoard: Moves = {
  turn(seconds) {
    const jolt = { start: 2.98, end: 3.9, size: 1.8, swings: 2 }

    return readSwing(seconds, jolt)
  },
}

function readLift(seconds: number, start: number) {
  const rises = readSoftShare(seconds, { start, end: start + 0.28 })
  const falls = readShare(seconds, { start: start + 0.32, end: start + 0.44 })

  return rises - falls * falls
}

// A press can come while the stick is shut, so it only ever lifts from where
// it is and falls back.
const clappingTwice: Moves = {
  turn(seconds) {
    const lifts = readLift(seconds, 0) + readLift(seconds, 0.54)

    return -18 * lifts
  },
}

const joltedTwice: Moves = {
  turn(seconds) {
    const firstJolt = { start: 0.44, end: 0.9, size: 2.6, swings: 1.5 }
    const secondJolt = { start: 0.98, end: 1.2, size: 2, swings: 1 }

    return readSwing(seconds, firstJolt) + readSwing(seconds, secondJolt)
  },
}

// It is stuck: it only jerks up, a little less each time.
const jammedStick: Moves = {
  turn(seconds) {
    const firstJerk = readJump(seconds, { start: 0, end: 0.3, height: 8 })
    const secondJerk = readJump(seconds, { start: 0.36, end: 0.62, height: 5 })
    const lastJerk = readJump(seconds, { start: 0.68, end: 0.9, height: 2.5 })

    return firstJerk + secondJerk + lastJerk
  },
}

function VideoPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  let answeringStick = clappingTwice

  if (isRefused) {
    answeringStick = jammedStick
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={joltedTwice} pivot={BOARD_FOOT} story={joltedBoard}>
        <Board isDetailed={isDetailed} />

        <Moving answer={answeringStick} pivot={HINGE} story={clappingStick}>
          <Drawing>
            <Surface color={accent} light={[0.4, 0.3, 0]} path={STICK_EDGE} />
            <Surface color={accent} light={[0.32, 0.08, 0]} path={STICK} />
            <Path d={STICK_STRIPES} fill={accentInk} fillOpacity={0.9} />
            <Surface color={design.ring} light={[0.7, 0]} path={PIN} />
          </Drawing>
        </Moving>
      </Moving>
    </>
  )
}

interface BoardProps {
  isDetailed: boolean
}

function Board({ isDetailed }: BoardProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        direction="across"
        light={[0.35, 0.2, 0, -0.2, -0.35]}
        path={BOARD_EDGE}
      />
      <Surface color={design.border} light={[0.72, 0.2]} path={BOARD} />
      <Surface color={design.border} light={[0.5, 0.05]} path={LOW_STICK} />
      <Surface
        color={design.switchTrack}
        light={[0, -0.2]}
        path={LOW_STRIPES}
      />

      {isDetailed && (
        <Path
          d={FIELDS}
          stroke={SHADE}
          strokeOpacity={0.16}
          strokeWidth={1.2}
        />
      )}

      <Path
        d={WORDS}
        stroke={SHADE}
        strokeLinecap="round"
        strokeOpacity={0.17}
        strokeWidth={4}
      />
    </Drawing>
  )
}

// A clapperboard claps once and waits for the next take.
export const videoScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [clappingStick, joltedBoard],
  answerMoves: [clappingTwice, joltedTwice, jammedStick],
  Picture: VideoPicture,
}
