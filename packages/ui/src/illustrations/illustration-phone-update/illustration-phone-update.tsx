import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  EMPTY_PLACE,
  PHONE_FRONT,
  PHONE_SIDE,
  PROGRESS,
  SCREEN,
  SHADOW,
  STAND_SIDE,
  STAND_TOP,
  TEXT_LINE,
  TILE_ARROW,
  TILE_CROSS,
  TILE_FRONT,
  TILE_SIDE,
} from './illustration-phone-update-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const PHONE_FOOT = { x: 142, y: 172 }
const PROGRESS_START = { x: 121.2, y: 127.2 }
const PROGRESS_TILT = 105.8
const SLOPE_OF_THE_PHONE = 0.284

const NEXT_ONE_COMES_AT = 5.8

// 1 before the phone takes the tile in and once the next one is there.
function readTileFade(seconds: number) {
  const isTakenIn = readSoftShare(seconds, { start: 4.9, end: 5.6 })
  const appears = readSoftShare(seconds, { start: 5.9, end: 6.9 })

  return 1 - isTakenIn + appears
}

// 0 where the tile waits, 1 on the screen, and below zero further away.
function readCloseness(seconds: number) {
  if (seconds > NEXT_ONE_COMES_AT) {
    return readSoftShare(seconds, { start: 5.9, end: 7.2 }) - 1
  }

  const arrives = readSoftShare(seconds, { start: 1.3, end: 2.1 })
  const landing = { start: 2.1, end: 2.7, size: -0.1, swings: 1 }

  return arrives + readSwing(seconds, landing)
}

const landingTile: Moves = {
  moveX(seconds) {
    return 13.8 * readCloseness(seconds)
  },
  moveY(seconds) {
    return -10 * readCloseness(seconds)
  },
  fade: readTileFade,
}

const nearingShade: Moves = {
  fade(seconds) {
    const strength = 0.6 + 0.4 * readCloseness(seconds)

    return strength * readTileFade(seconds)
  },
}

const nudgedPhone: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 2.05, end: 3.2, size: 2.5, swings: 2 })
  },
}

const growingProgress: Moves = {
  stretch(seconds) {
    const firstPart = readSoftShare(seconds, { start: 2.7, end: 3.4 })
    const lastPart = readSoftShare(seconds, { start: 3.7, end: 4.6 })

    // It is already see-through when it goes back to nothing.
    const isCleared = readShare(seconds, { start: 5.9, end: 6 })
    const length = (0.55 * firstPart + 0.449 * lastPart) * (1 - isCleared)

    return 0.001 + length
  },
  fade(seconds) {
    const appears = readShare(seconds, { start: 2.6, end: 2.7 })
    const disappears = readSoftShare(seconds, { start: 5.1, end: 5.8 })

    return appears - disappears
  },
}

// The tile takes a run-up away from the phone and comes back against it.
function readRunUp(seconds: number) {
  const runUp = readVisit(seconds, {
    leaves: { start: 0, end: 0.3 },
    returns: { start: 0.32, end: 0.55 },
  })

  return (
    runUp + readSwing(seconds, { start: 0.55, end: 1.2, size: 0.2, swings: 1 })
  )
}

const bumpingTile: Moves = {
  moveX(seconds) {
    return -13.8 * readRunUp(seconds)
  },
  moveY(seconds) {
    return 10 * readRunUp(seconds)
  },
}

const bumpedPhone: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.5, end: 1.2, size: 4, swings: 1.5 })
  },
}

// The phone doesn't take it, and the tile shakes its head.
function shakeHead(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.2, size: -13, swings: 3 })
}

const refusedTile: Moves = {
  moveX: shakeHead,
  moveY(seconds) {
    return shakeHead(seconds) * SLOPE_OF_THE_PHONE
  },
}

const restingPhone: Moves = {}

function PhoneUpdatePicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringTile = bumpingTile
  let answeringPhone = bumpedPhone
  let mark = TILE_ARROW

  if (isRefused) {
    answeringTile = refusedTile
    answeringPhone = restingPhone
    mark = TILE_CROSS
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Stand />
      </Drawing>

      <Moving answer={answeringPhone} pivot={PHONE_FOOT} story={nudgedPhone}>
        <Drawing>
          <Phone />

          {isDetailed && (
            <Path
              {...ROUND_LINE}
              d={TEXT_LINE}
              stroke={SHADE}
              strokeOpacity={0.14}
            />
          )}
        </Drawing>

        <Moving
          hinge={PROGRESS_TILT}
          pivot={PROGRESS_START}
          story={growingProgress}
        >
          <Drawing>
            <Path {...ROUND_LINE} d={PROGRESS} stroke={accent} />
          </Drawing>
        </Moving>

        <Moving story={nearingShade}>
          <Drawing clip={SCREEN}>
            <Glow radiusX={36} strength={0.34} x={144} y={104} />
          </Drawing>
        </Moving>

        <Moving answer={answeringTile} story={landingTile}>
          <Drawing>
            <Surface color={accent} light={[0.3, 0, -0.2]} path={TILE_SIDE} />
            <Path d={TILE_FRONT} stroke={accent} strokeWidth={1} />
            <Surface color={accent} light={[0.34, 0.1, 0]} path={TILE_FRONT} />
            <Path {...ROUND_LINE} d={mark} stroke={accentInk} strokeWidth={6} />
          </Drawing>
        </Moving>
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
        light={[0.3, 0.42, 0.42, 0.36, 0, -0.24]}
        path={STAND_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.3]} path={STAND_TOP} />
      <Glow radiusX={48} radiusY={18} strength={0.3} x={145.6} y={169.3} />
    </>
  )
}

function Phone() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        light={[0.3, -0.05, -0.2, -0.34]}
        path={PHONE_SIDE}
      />
      <Surface
        color={design.border}
        light={[0.8, 0.5, 0.2]}
        path={PHONE_FRONT}
      />
      <Path
        d={PHONE_FRONT}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.4}
        strokeWidth={0.8}
      />
      <Surface color={design.accent} light={[0.05, 0.45]} path={SCREEN} />
      <Path
        d={SCREEN}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.14}
        strokeWidth={0.8}
      />
      <Path d={EMPTY_PLACE} fill={SHADE} fillOpacity={0.09} />
      <Path {...ROUND_LINE} d={PROGRESS} stroke={SHADE} strokeOpacity={0.14} />
    </>
  )
}

const ROUND_LINE = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 4,
} as const

// The next version lands on a phone, a line fills up, and the phone takes it
// in. Then the one after that comes.
export const phoneUpdateScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [landingTile, nearingShade, nudgedPhone, growingProgress],
  answerMoves: [bumpingTile, bumpedPhone, refusedTile, restingPhone],
  Picture: PhoneUpdatePicture,
}
