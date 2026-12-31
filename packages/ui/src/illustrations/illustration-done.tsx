import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import {
  CARD,
  CHECK,
  CROSS,
  MARK,
  RUBBER,
  SHADOW,
  STACK_LINES,
  STACK_SIDE,
  STAMP_HANDLE,
  STAMP_SIDE,
  STAMP_TOP,
} from './illustration-done-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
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

const STACK_FOOT = { x: 128, y: 199 }
const HEIGHT_OVER_THE_CARD = 52

const CARD_LEAVES = { start: 1.3, end: 2.3 }
const CARD_IS_BACK_AT = 3.3

function readCardWay(seconds: number) {
  if (seconds > CARD_IS_BACK_AT) {
    return 0
  }

  return readSoftShare(seconds, CARD_LEAVES)
}

// The stamped card slides off. A new one gets its mark while the stamp is on
// it, so nobody sees it come.
const slidingCard: Moves = {
  moveX(seconds) {
    return 46 * readCardWay(seconds)
  },
  moveY(seconds) {
    return 17 * readCardWay(seconds)
  },
  fade(seconds) {
    const leaves = readShare(seconds, { start: 1.7, end: 2.3 })
    const returns = readShare(seconds, { start: 3.34, end: 3.4 })

    return 1 - leaves + returns
  },
}

function readStampDepth(seconds: number) {
  const falls = readShare(seconds, { start: 2.9, end: 3.25 })
  const rises = readSoftShare(seconds, { start: 3.6, end: 4.7 })

  return falls * falls - rises
}

const stampingStamp: Moves = {
  moveY(seconds) {
    const liftsFirst = readVisit(seconds, {
      leaves: { start: 2.4, end: 2.8 },
      returns: { start: 2.9, end: 3.1 },
    })

    return HEIGHT_OVER_THE_CARD * readStampDepth(seconds) - 7 * liftsFirst
  },
}

const nearingShade: Moves = {
  fade(seconds) {
    return 0.4 + 0.6 * readStampDepth(seconds)
  },
}

const pressedStack: Moves = {
  stretch(seconds) {
    const push = { start: 3.25, end: 4.1, size: -0.045, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

function readThumpDepth(seconds: number) {
  const falls = readShare(seconds, { start: 0, end: 0.2 })
  const rises = readSoftShare(seconds, { start: 0.36, end: 1.1 })

  return falls * falls - rises
}

const thumpingStamp: Moves = {
  moveY(seconds) {
    return HEIGHT_OVER_THE_CARD * readThumpDepth(seconds)
  },
}

const thumpedStack: Moves = {
  stretch(seconds) {
    const push = { start: 0.2, end: 1.1, size: -0.08, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

function DonePicture({ accent, accentInk, isDetailed, isRefused }: SceneProps) {
  const design = useDesign()
  let verdict = CHECK

  if (isRefused) {
    verdict = CROSS
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={thumpedStack} pivot={STACK_FOOT} story={pressedStack}>
        <Drawing>
          <Surface
            color={design.border}
            direction="across"
            light={[0.35, 0.45, 0.45, 0.4, -0.12, -0.2]}
            path={STACK_SIDE}
          />
          {isDetailed && (
            <Path d={STACK_LINES} stroke={SHADE} strokeOpacity={0.13} />
          )}
          <Card />
        </Drawing>

        <Moving story={slidingCard}>
          <Drawing>
            <Card />
            <Surface color={accent} light={[0.3, 0.05, -0.05]} path={MARK} />
            <Path
              d={verdict}
              fill="none"
              stroke={accentInk}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={5}
            />
          </Drawing>
        </Moving>
      </Moving>

      <Moving story={nearingShade}>
        <Drawing>
          <Glow radiusX={48} radiusY={28} strength={0.4} x={132} y={151} />
        </Drawing>
      </Moving>

      <Moving answer={thumpingStamp} story={stampingStamp}>
        <Stamp />
      </Moving>
    </>
  )
}

function Card() {
  const design = useDesign()

  return <Surface color={design.border} light={[0.72, 0.36]} path={CARD} />
}

function Stamp() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.viewerControl} light={[0.2, 0]} path={RUBBER} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.05, 0.4, 0.5, 0.4, 0.1, -0.15, -0.25]}
        path={STAMP_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.2]} path={STAMP_TOP} />
      <Glow radiusX={24} radiusY={11} strength={0.25} x={132} y={79} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.1, 0.5, 0.6, 0.3, 0, -0.22, -0.3]}
        path={STAMP_HANDLE}
      />
    </Drawing>
  )
}

// A stamp comes down on a stack of cards and leaves a check mark behind.
export const doneScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [slidingCard, stampingStamp, nearingShade, pressedStack],
  answerMoves: [thumpingStamp, thumpedStack],
  Picture: DonePicture,
}
