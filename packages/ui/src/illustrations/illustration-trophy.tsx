import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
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
  BOWL,
  FOOT,
  FOOT_EDGE,
  INSIDE,
  KNOB,
  LEFT_HANDLE,
  LEFT_HANDLE_SHINE,
  LEFT_SHINE,
  MIDDLE_SHINE,
  PLATE,
  PLATE_TEXT,
  PLINTH,
  PLINTH_CORNER,
  PLINTH_EDGE,
  PLINTH_FRONT,
  PLINTH_SIDE,
  PLINTH_TOP,
  RIGHT_HANDLE,
  RIGHT_HANDLE_SHINE,
  RIGHT_SHINE,
  RIM,
  SHADOW,
  STAR,
} from './illustration-trophy-outlines'

const CUP_FOOT = { x: 140, y: 148 }

const RAISED = {
  leaves: { start: 1.4, end: 2.6 },
  returns: { start: 5.4, end: 6.4 },
}

const raisedCup: Moves = {
  moveY(seconds) {
    return -20 * readVisit(seconds, RAISED)
  },
  turn(seconds) {
    const inTheAir = { start: 2.2, end: 5.8, size: 7, swings: 2 }
    const landing = { start: 6.4, end: 7.4, size: 2.4, swings: 2 }

    return readSwing(seconds, inTheAir) - readSwing(seconds, landing)
  },
}

const nearingShade: Moves = {
  fade(seconds) {
    return 1 - 0.6 * readVisit(seconds, RAISED)
  },
}

// Light wanders over the cup from the left to the right.
function createGlint(start: number): Moves {
  return {
    fade(seconds) {
      return readVisit(seconds, {
        leaves: { start, end: start + 0.35 },
        returns: { start: start + 0.35, end: start + 0.8 },
      })
    },
  }
}

const leftGlint = createGlint(3)
const middleGlint = createGlint(3.3)
const rightGlint = createGlint(3.6)

const HOP = { start: 0, end: 0.5, height: 20 }

const hoppingCup: Moves = {
  moveY(seconds) {
    return readJump(seconds, HOP)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 8, swings: 2.5 })
  },
}

const hoppingShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, HOP) / 40
  },
}

// It almost falls off its plinth.
const totteringCup: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 20, swings: 2 })
  },
}

function TrophyPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringCup = hoppingCup

  if (isRefused) {
    answeringCup = totteringCup
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Plinth isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={hoppingShade} story={nearingShade}>
        <Drawing clip={PLINTH_TOP}>
          <Glow radiusX={30} radiusY={13} strength={0.5} x={143} y={149} />
        </Drawing>
      </Moving>

      <Moving answer={answeringCup} pivot={CUP_FOOT} story={raisedCup}>
        <Cup accent={accent} accentInk={accentInk} isDetailed={isDetailed} />

        <Moving story={leftGlint}>
          <Glint path={LEFT_SHINE} />
        </Moving>

        <Moving story={middleGlint}>
          <Glint path={MIDDLE_SHINE} />
        </Moving>

        <Moving story={rightGlint}>
          <Glint path={RIGHT_SHINE} />
        </Moving>
      </Moving>
    </>
  )
}

interface PlinthProps {
  isDetailed: boolean
}

function Plinth({ isDetailed }: PlinthProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} path={PLINTH} />
      <Surface color={design.border} light={[0.5, 0.14]} path={PLINTH_FRONT} />
      <Surface
        color={design.border}
        light={[-0.12, -0.26]}
        path={PLINTH_SIDE}
      />
      <Surface color={design.border} light={[0.76, 0.4]} path={PLINTH_TOP} />
      <Path
        d={PLINTH_EDGE}
        fill="none"
        stroke={LIGHT}
        strokeLinejoin="round"
        strokeOpacity={0.5}
      />
      <Path d={PLINTH_CORNER} stroke={LIGHT} strokeOpacity={0.35} />
      <Surface color={design.switchTrack} light={[0.5, 0.1]} path={PLATE} />

      {isDetailed && (
        <Path
          d={PLATE_TEXT}
          stroke={SHADE}
          strokeLinecap="round"
          strokeOpacity={0.35}
          strokeWidth={2.2}
        />
      )}
    </>
  )
}

interface CupProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Cup({ accent, accentInk, isDetailed }: CupProps) {
  return (
    <Drawing>
      <Path {...BENT_BAR} d={LEFT_HANDLE} stroke={accent} />
      <Path {...BENT_BAR} d={RIGHT_HANDLE} stroke={accent} />
      <Path
        {...BENT_BAR}
        d={LEFT_HANDLE_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.4}
        strokeWidth={1.8}
      />
      <Path
        {...BENT_BAR}
        d={RIGHT_HANDLE_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.24}
        strokeWidth={1.8}
      />

      <Surface color={accent} direction="across" light={METAL} path={FOOT} />
      <Path
        d={FOOT_EDGE}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.3}
        strokeWidth={1.2}
      />
      <Surface color={accent} direction="across" light={METAL} path={BOWL} />
      <Surface color={accent} direction="across" light={METAL} path={KNOB} />
      <Surface color={accent} light={[0.6, 0.3, 0.16]} path={RIM} />
      <Surface color={accent} light={[-0.2, 0.2]} path={INSIDE} />

      {isDetailed && (
        <Path
          d={STAR}
          fill={accentInk}
          fillOpacity={0.9}
          stroke={accentInk}
          strokeLinejoin="round"
          strokeOpacity={0.9}
          strokeWidth={1.6}
        />
      )}
    </Drawing>
  )
}

interface GlintProps {
  path: string
}

function Glint({ path }: GlintProps) {
  return (
    <Drawing clip={BOWL}>
      <Path d={path} fill={LIGHT} fillOpacity={0.4} />
    </Drawing>
  )
}

const METAL = [0.06, 0.4, 0.26, 0.08, 0, 0, -0.1, 0.12]

const BENT_BAR = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeWidth: 7,
} as const

// A cup is lifted off its plinth, catches the light, and is put back.
export const trophyScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [raisedCup, nearingShade, leftGlint, middleGlint, rightGlint],
  answerMoves: [hoppingCup, hoppingShade, totteringCup],
  Picture: TrophyPicture,
}
