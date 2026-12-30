import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSwing,
} from './illustration-motion'
import {
  BALL,
  CHECK,
  CROSS,
  FIELD,
  SHADOW,
  SHIELD_DIP,
  SHIELD_FRONT,
  SHIELD_SIDE,
  STAND_SIDE,
  STAND_TOP,
} from './illustration-shield-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const SHIELD_FOOT = { x: 136, y: 174 }

const FLIES_IN = { start: 1.5, end: 2.1 }
const FALLS_DOWN = { start: 2.1, end: 2.65 }
const ROLLS_AWAY = { start: 2.1, end: 3.8 }

const HIT_HEIGHT = 74

// Someone throws a ball from the ground. It hits the shield, drops, and rolls
// back to where it came from.
function readBallAcross(seconds: number) {
  const flown = readShare(seconds, FLIES_IN)
  const stillToRoll = 1 - readShare(seconds, ROLLS_AWAY)
  const rolled = 1 - stillToRoll * stillToRoll

  return 80 * (flown - rolled)
}

function readBallDown(seconds: number) {
  const stillToFly = 1 - readShare(seconds, FLIES_IN)
  const fall = readShare(seconds, FALLS_DOWN)
  const bounce = readJump(seconds, { start: 2.65, end: 3.05, height: 13 })

  const height = 1 - stillToFly * stillToFly - fall * fall

  return bounce - HIT_HEIGHT * height
}

function readBallFade(seconds: number) {
  const appears = readShare(seconds, { start: 1.5, end: 1.65 })
  const disappears = readShare(seconds, { start: 3.2, end: 3.7 })

  return appears - disappears
}

const thrownBall: Moves = {
  moveX: readBallAcross,
  moveY: readBallDown,
  fade: readBallFade,
}

// The shade stays on the ground and gets darker when the ball comes close.
const ballShade: Moves = {
  moveX: readBallAcross,
  fade(seconds) {
    const closeness = 1 + readBallDown(seconds) / HIT_HEIGHT

    return closeness * readBallFade(seconds)
  },
}

const hitShield: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 2.1, end: 3.9, size: 8, swings: 2.5 })
  },
}

const hoppingShield: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { start: 0, end: 0.4, height: 12 })
    const landing = readJump(seconds, { start: 0.4, end: 0.6, height: 3 })

    return hop + landing
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.4, end: 1.2, size: -5, swings: 2 })
  },
}

const shakenShield: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 12, swings: 3 })
  },
}

function ShieldPicture({ accent, accentInk, isRefused }: SceneProps) {
  let answeringShield = hoppingShield
  let verdict = CHECK

  if (isRefused) {
    answeringShield = shakenShield
    verdict = CROSS
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving story={ballShade}>
        <Drawing>
          <Glow radiusX={15} radiusY={6} strength={0.42} x={18} y={199} />
        </Drawing>
      </Moving>

      <Drawing>
        <Stand />
      </Drawing>

      <Moving answer={answeringShield} pivot={SHIELD_FOOT} story={hitShield}>
        <Drawing>
          <Plate />
          <Surface color={accent} light={[0.36, 0.1, 0]} path={FIELD} />
          <Path
            d={verdict}
            fill="none"
            stroke={accentInk}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={8}
          />
        </Drawing>
      </Moving>

      <Moving story={thrownBall}>
        <Ball />
      </Moving>
    </>
  )
}

function Stand() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.3, 0.4, 0.4, 0.3, -0.1, -0.24]}
        path={STAND_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.3]} path={STAND_TOP} />
      <Glow radiusX={34} radiusY={12} strength={0.35} x={140} y={174} />
    </>
  )
}

function Plate() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        light={[0.35, 0, -0.2, -0.34]}
        path={SHIELD_SIDE}
      />
      <Surface
        color={design.border}
        light={[0.72, 0.4, 0.1]}
        path={SHIELD_FRONT}
      />
      <Path
        d={SHIELD_FRONT}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.45}
        strokeWidth={1}
      />
      <Surface color={design.border} light={[-0.18, 0.4]} path={SHIELD_DIP} />
    </>
  )
}

function Ball() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.switchTrack}
        direction="round"
        light={[0.75, 0.3, -0.1, -0.3]}
        path={BALL}
      />
    </Drawing>
  )
}

// A ball flies against a shield and drops. The shield rocks and stays.
export const shieldScene: IllustrationScene = {
  roundSeconds: 7.5,
  storyMoves: [thrownBall, ballShade, hitShield],
  answerMoves: [hoppingShield, shakenShield],
  Picture: ShieldPicture,
}
