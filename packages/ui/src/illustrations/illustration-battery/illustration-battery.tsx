import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import {
  BASE_DIP,
  BASE_SIDE,
  BASE_TOP,
  CAP_SIDE,
  CAP_TOP,
  CHARGE,
  CHARGE_FOOT,
  CHARGE_LEVEL,
  GLASS,
  GLASS_FAR_SHINE,
  GLASS_SHINE,
  POLE_SIDE,
  POLE_TOP,
  SHADOW,
} from './illustration-battery-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Motion,
  type Moves,
  readJump,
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

const BATTERY_FOOT = { x: 134, y: 200 }
const CHARGE_BOTTOM = { x: 134, y: 168.5 }

const CHARGE_AT_REST = 40
const FULL_RISE = 44

// It charges in two goes, stays full for a while, and is slowly used up.
function readCharging(seconds: number) {
  const firstPart = readSoftShare(seconds, { start: 1.2, end: 2.4 })
  const lastPart = readSoftShare(seconds, { start: 2.6, end: 3.6 })
  const isUsedUp = readSoftShare(seconds, { start: 4.9, end: 7.6 })

  return FULL_RISE * (0.6 * firstPart + 0.4 * lastPart - isUsedUp)
}

// It tries twice and can't hold it.
function readFailing(seconds: number) {
  const firstTry = readVisit(seconds, {
    leaves: { start: 1.2, end: 1.9 },
    returns: { start: 2, end: 2.4 },
  })

  const secondTry = readVisit(seconds, {
    leaves: { start: 2.9, end: 3.6 },
    returns: { start: 3.7, end: 4.1 },
  })

  const isEmptied = readVisit(seconds, {
    leaves: { start: 4.1, end: 5 },
    returns: { start: 6.4, end: 7.8 },
  })

  return 14 * firstTry + 11 * secondTry - 24 * isEmptied
}

// The body of the charge grows from below, and its top goes up with it.
function growCharge(readRise: Motion): Moves {
  return {
    stretch(seconds) {
      return 1 + readRise(seconds) / CHARGE_AT_REST
    },
  }
}

function liftLevel(readRise: Motion): Moves {
  return {
    moveY(seconds) {
      return -readRise(seconds)
    },
  }
}

const chargingBody = growCharge(readCharging)
const chargingLevel = liftLevel(readCharging)
const failingBody = growCharge(readFailing)
const failingLevel = liftLevel(readFailing)

// The answers stay so small that even a full charge ends behind the cap.
const jumpingCharge: Moves = {
  stretch(seconds) {
    const surge = readVisit(seconds, {
      leaves: { start: 0.05, end: 0.35 },
      returns: { start: 0.45, end: 0.9 },
    })

    const settling = { start: 0.9, end: 1.2, size: -0.05, swings: 1 }

    return 1 + 0.25 * surge + readSwing(seconds, settling)
  },
}

const sloshingCharge: Moves = {
  stretch(seconds) {
    const slosh = { start: 0, end: 1.2, size: -0.24, swings: 2.5 }

    return 1 + readSwing(seconds, slosh)
  },
}

const hoppingBattery: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { start: 0, end: 0.36, height: 10 })
    const landing = readJump(seconds, { start: 0.36, end: 0.54, height: 3 })

    return hop + landing
  },
}

const shakenBattery: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 7, swings: 3.5 })
  },
}

function pickMoves(isRefused: boolean) {
  if (isRefused) {
    return {
      bodyStory: failingBody,
      levelStory: failingLevel,
      answeringCharge: sloshingCharge,
      answeringBattery: shakenBattery,
    }
  }

  return {
    bodyStory: chargingBody,
    levelStory: chargingLevel,
    answeringCharge: jumpingCharge,
    answeringBattery: hoppingBattery,
  }
}

function BatteryPicture({ accent, isRefused }: SceneProps) {
  const { bodyStory, levelStory, answeringCharge, answeringBattery } =
    pickMoves(isRefused)

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={answeringBattery} pivot={BATTERY_FOOT}>
        <Drawing>
          <Base />
          <ChargePiece accent={accent} path={CHARGE_FOOT} />
        </Drawing>

        <Moving answer={answeringCharge} pivot={CHARGE_BOTTOM}>
          <Moving pivot={CHARGE_BOTTOM} story={bodyStory}>
            <Drawing>
              <ChargePiece accent={accent} path={CHARGE} />
            </Drawing>
          </Moving>

          <Moving story={levelStory}>
            <Drawing>
              <Surface color={accent} light={[0.5, 0.2]} path={CHARGE_LEVEL} />
            </Drawing>
          </Moving>
        </Moving>

        <Drawing>
          <Glass />
          <Cap />
        </Drawing>
      </Moving>
    </>
  )
}

interface ChargePieceProps {
  accent: string
  path: string
}

function ChargePiece({ accent, path }: ChargePieceProps) {
  return (
    <Surface
      color={accent}
      direction="across"
      light={[0.12, 0.34, 0.2, 0.04, -0.04]}
      path={path}
    />
  )
}

function Base() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={ROUND_WALL}
        path={BASE_SIDE}
      />
      <Surface color={design.border} light={[0.6, 0.1]} path={BASE_TOP} />
      <Surface color={design.border} light={[-0.3, -0.4]} path={BASE_DIP} />
      <Path d={GLASS} fill={design.switchTrack} fillOpacity={0.35} />
    </>
  )
}

function Glass() {
  return (
    <>
      <Surface
        direction="across"
        light={[0.3, 0.12, 0, 0, -0.04, -0.16]}
        path={GLASS}
      />
      <Path {...SHINE} d={GLASS_SHINE} strokeOpacity={0.6} strokeWidth={4.4} />
      <Path
        {...SHINE}
        d={GLASS_FAR_SHINE}
        strokeOpacity={0.3}
        strokeWidth={2.2}
      />
    </>
  )
}

function Cap() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={ROUND_WALL}
        path={CAP_SIDE}
      />
      <Surface color={design.border} light={[0.72, 0.25]} path={CAP_TOP} />
      <Glow radiusX={25} radiusY={11} strength={0.3} x={136} y={61} />
      <Surface
        color={design.switchTrack}
        direction="across"
        light={ROUND_WALL}
        path={POLE_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.2]} path={POLE_TOP} />
    </>
  )
}

const ROUND_WALL = [0.05, 0.4, 0.5, 0.42, 0.2, -0.06, -0.2, -0.28]
const SHINE = { stroke: LIGHT, strokeLinecap: 'round' } as const

// A battery fills up and is slowly used again. A broken one can't hold its
// charge.
export const batteryScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [chargingBody, chargingLevel, failingBody, failingLevel],
  answerMoves: [jumpingCharge, sloshingCharge, hoppingBattery, shakenBattery],
  Picture: BatteryPicture,
}
