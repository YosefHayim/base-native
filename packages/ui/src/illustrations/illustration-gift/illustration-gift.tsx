import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import {
  CORNER,
  FRONT,
  FRONT_BAND,
  FRONT_SHADE,
  INSIDE,
  KNOT,
  LEFT_LOOP,
  LEFT_LOOP_INSIDE,
  LEFT_TAIL,
  LID_EDGES,
  LID_FRONT,
  LID_FRONT_BAND,
  LID_SIDE,
  LID_SIDE_BAND,
  LID_TOP,
  LID_TOP_BANDS,
  RIGHT_LOOP,
  RIGHT_LOOP_INSIDE,
  RIGHT_TAIL,
  SHADOW,
  SIDE,
  SIDE_BAND,
  SIDE_SHADE,
} from './illustration-gift-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const GIFT_FOOT = { x: 138, y: 167 }
const LID_MIDDLE = { x: 138, y: 120 }
const BOW_KNOT = { x: 138, y: 102 }

const LID_IS_UP = {
  leaves: { start: 1.5, end: 2.3 },
  returns: { start: 4.4, end: 4.8 },
}

// The lid lifts for a peek inside, turns a little, and falls shut.
const peekingLid: Moves = {
  moveY(seconds) {
    const bounce = readJump(seconds, { start: 4.8, end: 5.05, height: 3.5 })

    return bounce - 20 * readVisit(seconds, LID_IS_UP)
  },
  turn(seconds) {
    const looking = { start: 2.3, end: 4.3, size: 4, swings: 1.5 }

    return readSwing(seconds, looking) - 7 * readVisit(seconds, LID_IS_UP)
  },
}

const leavingShade: Moves = {
  fade(seconds) {
    return 1 - readVisit(seconds, LID_IS_UP)
  },
}

const wobblingBow: Moves = {
  turn(seconds) {
    const start = readSwing(seconds, { start: 1.5, end: 3, size: 4, swings: 2 })
    const end = readSwing(seconds, { start: 4.8, end: 6.4, size: 6, swings: 3 })

    return start + end
  },
}

const HOP = { start: 0.1, end: 0.55 }

const hoppingGift: Moves = {
  moveY(seconds) {
    return readJump(seconds, { ...HOP, height: 15 })
  },
  stretch(seconds) {
    const landing = { start: HOP.end, end: 1.1, size: -0.045, swings: 1.5 }

    return 1 + readSwing(seconds, landing)
  },
}

const fadingShadow: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...HOP, height: 0.5 })
  },
}

// The lid flies a little further than the box, and lands after it.
const LID_FLIES = { start: 0.22, end: 0.78 }

const flyingLid: Moves = {
  moveY(seconds) {
    const bounce = readJump(seconds, { start: 0.78, end: 0.95, height: 3 })

    return bounce + readJump(seconds, { ...LID_FLIES, height: 16 })
  },
  turn(seconds) {
    return readSwing(seconds, { ...LID_FLIES, size: 9, swings: 1 })
  },
}

const flickeringShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...LID_FLIES, height: 0.9 })
  },
}

const shakenBow: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 9, swings: 3 })
  },
}

// It is not for opening yet: the lid is tried twice and stays on.
const stuckLid: Moves = {
  moveY(seconds) {
    const firstTry = readJump(seconds, { start: 0, end: 0.26, height: 5 })
    const secondTry = readJump(seconds, { start: 0.34, end: 0.6, height: 5 })

    return firstTry + secondTry
  },
}

const shakenGift: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 4, swings: 3.5 })
  },
}

const STANDS_STILL: Moves = {}

function pickAnswer(isRefused: boolean) {
  if (isRefused) {
    return {
      gift: shakenGift,
      shadow: STANDS_STILL,
      lid: stuckLid,
      lidShade: STANDS_STILL,
    }
  }

  return {
    gift: hoppingGift,
    shadow: fadingShadow,
    lid: flyingLid,
    lidShade: flickeringShade,
  }
}

function GiftPicture({ accent, isRefused }: SceneProps) {
  const answer = pickAnswer(isRefused)

  return (
    <>
      <Moving answer={answer.shadow}>
        <Drawing>
          <GroundShadow path={SHADOW} />
        </Drawing>
      </Moving>

      <Moving answer={answer.gift} pivot={GIFT_FOOT}>
        <Box accent={accent} />

        <Moving answer={answer.lidShade} story={leavingShade}>
          <Drawing>
            <Surface direction="down" light={[-0.26, 0]} path={FRONT_SHADE} />
            <Surface direction="down" light={[-0.26, 0]} path={SIDE_SHADE} />
          </Drawing>
        </Moving>

        <Moving answer={answer.lid} pivot={LID_MIDDLE} story={peekingLid}>
          <Lid accent={accent} />

          <Moving answer={shakenBow} pivot={BOW_KNOT} story={wobblingBow}>
            <Bow accent={accent} />
          </Moving>
        </Moving>
      </Moving>
    </>
  )
}

interface PartProps {
  accent: string
}

function Box({ accent }: PartProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        direction="down"
        light={[-0.3, -0.5]}
        path={INSIDE}
      />
      <Surface color={design.border} light={[0.42, 0.08]} path={FRONT} />
      <Surface color={design.border} light={[-0.13, -0.27]} path={SIDE} />
      <Surface color={accent} light={[0.24, 0]} path={FRONT_BAND} />
      <Surface color={accent} light={[0.08, -0.12]} path={SIDE_BAND} />
      <Path d={CORNER} stroke={LIGHT} strokeOpacity={0.4} />
    </Drawing>
  )
}

function Lid({ accent }: PartProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.66, 0.22]} path={LID_FRONT} />
      <Surface color={design.border} light={[-0.06, -0.2]} path={LID_SIDE} />
      <Surface color={design.border} light={[0.62, 0.26]} path={LID_TOP} />
      <Surface color={accent} light={[0.3, 0.1]} path={LID_FRONT_BAND} />
      <Surface color={accent} light={[0.12, 0]} path={LID_SIDE_BAND} />
      <Surface color={accent} light={[0.34, 0.14]} path={LID_TOP_BANDS} />
      <Path
        d={LID_EDGES}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.5}
        strokeWidth={1.1}
      />
    </Drawing>
  )
}

function Bow({ accent }: PartProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.36, -0.16]} path={LEFT_TAIL} />
      <Surface color={accent} light={[-0.22, 0.3]} path={RIGHT_TAIL} />
      <Surface color={accent} light={[0.5, 0.2, -0.24]} path={LEFT_LOOP} />
      <Surface
        color={accent}
        direction="down"
        light={[-0.3, -0.52]}
        path={LEFT_LOOP_INSIDE}
      />
      <Surface color={accent} light={[0.44, 0.18, -0.26]} path={RIGHT_LOOP} />
      <Surface
        color={accent}
        direction="down"
        light={[-0.3, -0.52]}
        path={RIGHT_LOOP_INSIDE}
      />
      <Surface
        color={accent}
        direction="round"
        light={[0.55, 0.16, -0.3]}
        path={KNOT}
      />
    </Drawing>
  )
}

// A wrapped present. Its lid lifts for a peek and falls shut again.
export const giftScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [peekingLid, leavingShade, wobblingBow],
  answerMoves: [
    STANDS_STILL,
    hoppingGift,
    fadingShadow,
    flyingLid,
    flickeringShade,
    shakenBow,
    stuckLid,
    shakenGift,
  ],
  Picture: GiftPicture,
}
