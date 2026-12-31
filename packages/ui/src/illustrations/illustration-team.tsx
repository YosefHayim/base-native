import { G, Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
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
import {
  FRONT_CHAIR,
  SHADOW,
  SIDE_CHAIR,
  TABLE_EDGE,
  TABLE_FOOT_EDGE,
  TABLE_FOOT_TOP,
  TABLE_POST,
  TABLE_TOP,
} from './illustration-team-outlines'

const FREE_CHAIR_FOOT = { x: 109, y: 187 }

// The free chair is offered: it comes away from the table and goes back.
function readWayOut(seconds: number) {
  return readVisit(seconds, {
    leaves: { start: 1.4, end: 2.8 },
    returns: { start: 5.2, end: 6.6 },
  })
}

const offeredChair: Moves = {
  moveX(seconds) {
    return -13 * readWayOut(seconds)
  },
  moveY(seconds) {
    return 9.4 * readWayOut(seconds)
  },
}

const settlingChair: Moves = {
  turn(seconds) {
    const stopsOutside = { start: 2.5, end: 3.6, size: -3, swings: 1.5 }
    const stopsInside = { start: 6.3, end: 7.4, size: 3, swings: 1.5 }

    return readSwing(seconds, stopsOutside) + readSwing(seconds, stopsInside)
  },
}

const HOP = { start: 0, end: 0.5, height: 22 }

const hoppingChair: Moves = {
  moveY(seconds) {
    return readJump(seconds, HOP)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: -9, swings: 2.5 })
  },
}

const hoppingShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, HOP) / 40
  },
}

// It almost falls over backward.
const tippingChair: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: -30, swings: 1.5 })
  },
}

function TeamPicture({ accent, isRefused }: SceneProps) {
  const design = useDesign()
  let answeringChair = hoppingChair

  if (isRefused) {
    answeringChair = tippingChair
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} strength={0.17} />
        <Glow radiusX={27} radiusY={13} strength={0.2} x={169} y={135} />
        <Glow radiusX={27} radiusY={13} strength={0.2} x={89} y={144} />
        <Chair
          backPlace={BACK_BEHIND}
          parts={FRONT_CHAIR}
          place={PLACE_BEHIND}
        />
        <Chair parts={SIDE_CHAIR} />
        <Table />
        <Chair
          backPlace={BACK_ON_THE_RIGHT}
          parts={SIDE_CHAIR}
          place={PLACE_ON_THE_RIGHT}
        />
      </Drawing>

      <Moving story={offeredChair}>
        <Moving answer={hoppingShade}>
          <Drawing>
            <Glow radiusX={31} radiusY={14} strength={0.32} x={109} y={180} />
          </Drawing>
        </Moving>

        <Moving
          answer={answeringChair}
          pivot={FREE_CHAIR_FOOT}
          story={settlingChair}
        >
          <Drawing>
            <Chair color={accent} legColor={design.ring} parts={FRONT_CHAIR} />
          </Drawing>
        </Moving>
      </Moving>
    </>
  )
}

interface ChairProps {
  parts: typeof FRONT_CHAIR
  place?: string
  backPlace?: string
  color?: string
  legColor?: string
}

function Chair({ parts, place, backPlace, color, legColor }: ChairProps) {
  const design = useDesign()
  const { border, switchTrack } = design
  const chairColor = color ?? border

  return (
    <G transform={place}>
      <Path
        d={parts.legs}
        stroke={legColor ?? switchTrack}
        strokeLinecap="round"
        strokeWidth={4.2}
      />
      <Path
        d={parts.legs}
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.4}
        strokeWidth={1.2}
      />
      <Surface color={chairColor} light={[0.06, -0.3]} path={parts.seat} />
      <Surface color={chairColor} light={[0.66, 0.24]} path={parts.seatTop} />

      <G transform={backPlace}>
        <Surface color={chairColor} light={[0.7, -0.34]} path={parts.back} />
        <Surface
          color={chairColor}
          light={[0.4, -0.06]}
          path={parts.backFace}
        />
      </G>
    </G>
  )
}

function Table() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={TABLE_FOOT_EDGE}
      />
      <Surface color={design.border} light={[0.5, 0.1]} path={TABLE_FOOT_TOP} />
      <Glow radiusX={19} radiusY={7} strength={0.3} x={139} y={157} />
      <Surface
        color={design.border}
        direction="across"
        light={[0, 0.3, -0.1, -0.3]}
        path={TABLE_POST}
      />
      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={TABLE_EDGE}
      />
      <Surface color={design.border} light={[0.84, 0.44]} path={TABLE_TOP} />
    </>
  )
}

const PLACE_BEHIND = 'translate(63.4 -46)'
const BACK_BEHIND = 'translate(13.6 -9.9)'
const PLACE_ON_THE_RIGHT = 'translate(101.4 28.8)'
const BACK_ON_THE_RIGHT = 'translate(21.7 6.2)'

const ROUND = [-0.04, 0.26, 0.5, 0.46, 0.24, 0, -0.16, -0.26]

// One free chair at a table comes forward for somebody, and goes back again.
export const teamScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [offeredChair, settlingChair],
  answerMoves: [hoppingChair, hoppingShade, tippingChair],
  Picture: TeamPicture,
}
