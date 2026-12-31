import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  ARM,
  ARM_HEAD,
  CAP,
  CAP_SIDE,
  GROOVES,
  KNOB,
  KNOB_SIDE,
  LABEL,
  LABEL_MARK,
  PIN,
  PLATTER,
  PLATTER_SIDE,
  PLINTH_FOOT,
  PLINTH_SIDE,
  PLINTH_TOP,
  POST,
  POST_SIDE,
  RECORD,
  RECORD_EDGE,
  SHADOW,
  SHEEN,
  WEIGHT,
} from './illustration-music-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const ARM_PIVOT = { x: 196.7, y: 104.3 }

// Where the mark on the label is after a quarter of a round, seen at an angle.
const AT_THE_START = { x: 8.4, y: 2.4 }
const AFTER_A_QUARTER = { x: 5.2, y: -3.8 }

const ROUNDS = 5

function readAcross(rounds: number) {
  const angle = rounds * 2 * Math.PI
  const place =
    AT_THE_START.x * Math.cos(angle) + AFTER_A_QUARTER.x * Math.sin(angle)

  return place - AT_THE_START.x
}

function readDown(rounds: number) {
  const angle = rounds * 2 * Math.PI
  const place =
    AT_THE_START.y * Math.cos(angle) + AFTER_A_QUARTER.y * Math.sin(angle)

  return place - AT_THE_START.y
}

function readPlayedRounds(seconds: number) {
  return ROUNDS * readSoftShare(seconds, { start: 1, end: 8.2 })
}

const spinningMark: Moves = {
  moveX(seconds) {
    return readAcross(readPlayedRounds(seconds))
  },
  moveY(seconds) {
    return readDown(readPlayedRounds(seconds))
  },
}

// The arm goes over to the record, wanders inwards while it plays, and goes
// back to its place.
const playingArm: Moves = {
  turn(seconds) {
    const isOnTheRecord = readVisit(seconds, {
      leaves: { start: 1.6, end: 2.6 },
      returns: { start: 7.2, end: 8.3 },
    })

    const wandersIn = readVisit(seconds, {
      leaves: { start: 2.8, end: 6.8 },
      returns: { start: 7.2, end: 8.3 },
    })

    return 16 * isOnTheRecord + 5 * wandersIn
  },
  moveY(seconds) {
    const firstLift = readVisit(seconds, {
      leaves: { start: 1.3, end: 1.7 },
      returns: { start: 2.6, end: 3 },
    })

    const lastLift = readVisit(seconds, {
      leaves: { start: 6.8, end: 7.2 },
      returns: { start: 8.3, end: 8.7 },
    })

    return -5 * (firstLift + lastLift)
  },
}

function readScratch(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.2, size: 0.45, swings: 2.5 })
}

const scratchedMark: Moves = {
  moveX(seconds) {
    return readAcross(readScratch(seconds))
  },
  moveY(seconds) {
    return readDown(readScratch(seconds))
  },
}

const hoppingArm: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { start: 0, end: 0.4, height: 5 })
    const bounce = readJump(seconds, { start: 0.4, end: 0.62, height: 2 })

    return hop + bounce
  },
}

// The needle doesn't hold: it slips off again and again.
const slippingArm: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.15, size: 12, swings: 3 })
  },
  moveY(seconds) {
    const firstHop = readJump(seconds, { start: 0, end: 0.3, height: 6 })
    const secondHop = readJump(seconds, { start: 0.35, end: 0.65, height: 5 })

    return firstHop + secondHop
  },
}

function MusicPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  let answeringArm = hoppingArm

  if (isRefused) {
    answeringArm = slippingArm
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Plinth />
        <Record accent={accent} accentInk={accentInk} isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={scratchedMark} story={spinningMark}>
        <Drawing>
          <Path d={LABEL_MARK} fill={SHADE} fillOpacity={0.4} />
        </Drawing>
      </Moving>

      <Drawing>
        <Path d={PIN} fill={SHADE} fillOpacity={0.6} />
        <Surface
          color={design.border}
          direction="across"
          light={[0.35, 0.1, -0.35]}
          path={POST_SIDE}
        />
        <Surface color={design.border} light={[0.7, 0.2]} path={POST} />
      </Drawing>

      <Moving answer={answeringArm} pivot={ARM_PIVOT} story={playingArm}>
        <Arm />
      </Moving>

      <Drawing>
        <Surface
          color={design.border}
          direction="across"
          light={[0.3, 0.1, -0.35]}
          path={CAP_SIDE}
        />
        <Surface color={design.border} light={[0.8, 0.3]} path={CAP} />
      </Drawing>
    </>
  )
}

function Plinth() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[-0.45, -0.6]} path={PLINTH_FOOT} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.02, 0.36, 0.42, 0.46, 0.4, 0.26, 0.04, -0.14, -0.22]}
        path={PLINTH_SIDE}
      />
      <Surface color={design.border} light={[0.66, 0.16]} path={PLINTH_TOP} />
      <Surface
        color={design.switchTrack}
        direction="across"
        light={[0.4, 0.2, -0.1, -0.3]}
        path={PLATTER_SIDE}
      />
      <Surface color={design.switchTrack} light={[0.5, 0.1]} path={PLATTER} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.3, 0.1, -0.3]}
        path={KNOB_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.2]} path={KNOB} />
    </>
  )
}

interface RecordProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Record({ accent, accentInk, isDetailed }: RecordProps) {
  const design = useDesign()

  return (
    <>
      <Surface
        color={accent}
        direction="across"
        light={[0.1, 0.35, 0.1, 0]}
        path={RECORD_EDGE}
      />
      <Surface color={accent} light={[0.3, 0.08, 0, 0.14]} path={RECORD} />

      {isDetailed && (
        <Path
          d={GROOVES}
          fill="none"
          stroke={accentInk}
          strokeOpacity={0.2}
          strokeWidth={0.9}
        />
      )}

      <Path d={SHEEN} fill={LIGHT} fillOpacity={0.13} />
      <Surface color={design.border} light={[0.6, 0.1]} path={LABEL} />
    </>
  )
}

function Arm() {
  const design = useDesign()

  return (
    <Drawing>
      <Path
        {...ROUND_BAR}
        d={ARM}
        stroke={design.switchTrack}
        strokeWidth={4.4}
      />
      <Path
        {...ROUND_BAR}
        d={ARM}
        stroke={LIGHT}
        strokeOpacity={0.6}
        strokeWidth={1.4}
      />
      <Surface color={design.border} light={[0.6, 0.1, -0.2]} path={WEIGHT} />
      <Path {...ROUND_BAR} d={ARM_HEAD} stroke={design.ring} strokeWidth={8} />
    </Drawing>
  )
}

const ROUND_BAR = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

// A record player plays one side of a record and puts its arm away.
export const musicScene: IllustrationScene = {
  roundSeconds: 9.5,
  storyMoves: [spinningMark, playingArm],
  answerMoves: [scratchedMark, hoppingArm, slippingArm],
  Picture: MusicPicture,
}
