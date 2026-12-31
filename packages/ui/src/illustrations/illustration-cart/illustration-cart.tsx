import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BACK_RIM,
  BACK_ROPE,
  CORNER,
  EYELETS,
  FOLDS,
  FRONT,
  FRONT_FOOT,
  HEM,
  INNER_FOLD,
  OPENING,
  RIM,
  ROPE,
  SHADOW,
  SIDE_FAR,
  SIDE_FOOT,
  SIDE_NEAR,
} from './illustration-cart-outlines'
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

const BAG_FOOT = { x: 140, y: 178 }
const FRONT_EYELETS_MIDDLE = { x: 126.6, y: 112.5 }
const BACK_EYELETS_MIDDLE = { x: 153, y: 93.2 }
const EYELETS_TILT = 15.8

const HANDLES_ARE_DOWN = {
  leaves: { start: 1.4, end: 1.95 },
  returns: { start: 4.4, end: 4.95 },
}

const BAG_IS_LIFTED = {
  leaves: { start: 5, end: 5.5 },
  returns: { start: 5.8, end: 6.1 },
}

// The front handle falls over the edge and hangs down there.
const floppingRope: Moves = {
  stretch(seconds) {
    const settling = { start: 1.95, end: 3.2, size: 0.16, swings: 2 }
    const isDown = readVisit(seconds, HANDLES_ARE_DOWN)

    return 1 - 1.62 * isDown + readSwing(seconds, settling)
  },
}

const leaningRope: Moves = {
  stretch(seconds) {
    return 1 - 0.3 * readVisit(seconds, HANDLES_ARE_DOWN)
  },
}

// Someone takes both handles, lifts the empty bag and puts it back.
const liftedBag: Moves = {
  moveY(seconds) {
    return -11 * readVisit(seconds, BAG_IS_LIFTED)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 5.1, end: 6.1, size: 3, swings: 1 })
  },
  stretch(seconds) {
    const landing = { start: 6.1, end: 6.9, size: -0.04, swings: 1 }

    return 1 + readSwing(seconds, landing)
  },
}

const paleShadow: Moves = {
  fade(seconds) {
    return 1 - 0.35 * readVisit(seconds, BAG_IS_LIFTED)
  },
}

const HOP = { start: 0.1, end: 0.56 }

const hoppingBag: Moves = {
  moveY(seconds) {
    return readJump(seconds, { ...HOP, height: 16 })
  },
  stretch(seconds) {
    const landing = { start: HOP.end, end: 1.1, size: -0.05, swings: 1.5 }

    return 1 + readSwing(seconds, landing)
  },
}

const swingingRope: Moves = {
  stretch(seconds) {
    const swing = { start: 0.1, end: 1.2, size: 0.4, swings: 2.5 }

    return 1 + readSwing(seconds, swing)
  },
}

const fadingShadow: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...HOP, height: 0.5 })
  },
}

// 0 at rest, up to 1 when the handles are pulled hardest.
function readTwoTugs(seconds: number) {
  const firstTug = readJump(seconds, { start: 0, end: 0.3, height: 1 })
  const secondTug = readJump(seconds, { start: 0.38, end: 0.68, height: 1 })

  return -firstTug - secondTug
}

// The bag won't leave the ground, however hard the handles are pulled.
const tuggedRope: Moves = {
  stretch(seconds) {
    return 1 + 0.24 * readTwoTugs(seconds)
  },
}

const stuckBag: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 3, swings: 3 })
  },
}

const STANDS_STILL: Moves = {}

function pickAnswer(isRefused: boolean) {
  if (isRefused) {
    return { bag: stuckBag, rope: tuggedRope, shadow: STANDS_STILL }
  }

  return { bag: hoppingBag, rope: swingingRope, shadow: fadingShadow }
}

function CartPicture({ accent, isDetailed, isRefused }: SceneProps) {
  const answer = pickAnswer(isRefused)

  return (
    <>
      <Moving answer={answer.shadow} story={paleShadow}>
        <Drawing>
          <GroundShadow path={SHADOW} />
        </Drawing>
      </Moving>

      <Moving answer={answer.bag} pivot={BAG_FOOT} story={liftedBag}>
        <Inside />

        <Moving
          answer={answer.rope}
          hinge={EYELETS_TILT}
          pivot={BACK_EYELETS_MIDDLE}
          story={leaningRope}
        >
          <Rope accent={accent} path={BACK_ROPE} />
        </Moving>

        <Outside isDetailed={isDetailed} />

        <Moving
          answer={answer.rope}
          hinge={EYELETS_TILT}
          pivot={FRONT_EYELETS_MIDDLE}
          story={floppingRope}
        >
          <Rope accent={accent} path={ROPE} />
        </Moving>
      </Moving>
    </>
  )
}

interface RopeProps {
  accent: string
  path: string
}

function Rope({ accent, path }: RopeProps) {
  return (
    <Drawing>
      <Path {...ROUND_LINE} d={path} stroke={accent} strokeWidth={5.6} />
      <Path
        {...ROUND_LINE}
        d={path}
        stroke={LIGHT}
        strokeOpacity={0.24}
        strokeWidth={1.6}
      />
    </Drawing>
  )
}

function Inside() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        direction="down"
        light={[-0.16, -0.46]}
        path={OPENING}
      />
      <Surface color={design.border} light={[-0.34, -0.5]} path={INNER_FOLD} />
      <Path {...EDGE_LINE} d={BACK_RIM} />
    </Drawing>
  )
}

interface OutsideProps {
  isDetailed: boolean
}

function Outside({ isDetailed }: OutsideProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.62, 0.34, 0.12]} path={FRONT} />
      <Surface
        color={design.border}
        direction="down"
        light={[-0.18, -0.34]}
        path={SIDE_NEAR}
      />
      <Surface
        color={design.border}
        direction="down"
        light={[-0.02, -0.18]}
        path={SIDE_FAR}
      />
      <Surface
        color={design.border}
        direction="down"
        light={[-0.1, -0.24]}
        path={SIDE_FOOT}
      />
      <Surface direction="down" light={[-0.1, 0]} path={FRONT_FOOT} />
      <Path {...CREASE} d={FOLDS} />

      {isDetailed && <Path {...CREASE} d={HEM} />}

      <Path {...EDGE_LINE} d={RIM} />
      <Path {...EDGE_LINE} d={CORNER} />
      <Path
        {...ROUND_LINE}
        d={EYELETS}
        stroke={design.ring}
        strokeWidth={8.4}
      />
      <Path
        {...ROUND_LINE}
        d={EYELETS}
        stroke={LIGHT}
        strokeOpacity={0.5}
        strokeWidth={7}
      />
    </Drawing>
  )
}

const ROUND_LINE = { fill: 'none', strokeLinecap: 'round' } as const

const EDGE_LINE = {
  fill: 'none',
  stroke: LIGHT,
  strokeLinejoin: 'round',
  strokeOpacity: 0.5,
  strokeWidth: 1.2,
} as const

const CREASE = {
  fill: 'none',
  stroke: SHADE,
  strokeOpacity: 0.12,
  strokeWidth: 0.8,
} as const

// An empty shopping bag. A handle flops over, and someone picks the bag up.
export const cartScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [floppingRope, leaningRope, liftedBag, paleShadow],
  answerMoves: [
    STANDS_STILL,
    hoppingBag,
    swingingRope,
    fadingShadow,
    tuggedRope,
    stuckBag,
  ],
  Picture: CartPicture,
}
