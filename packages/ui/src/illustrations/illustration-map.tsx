import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  FOLD_LINES,
  LIT_FOLDS,
  MAIN_ROAD,
  NEAR_EDGE,
  PARKS,
  PIN,
  PIN_EYE,
  PIN_EYE_SHADE,
  RIVER,
  SHADED_FOLDS,
  SHADOW,
  SIDE_ROADS,
} from './illustration-map-outlines'
import {
  type Moves,
  readJump,
  readShare,
  readSwing,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const PIN_TIP = { x: 150.8, y: 146.6 }
const MAP_FOOT = { x: 131, y: 188 }

// The pin tries the far corner, then the near one, and comes home.
const HOP_TO_FAR_CORNER = { start: 1.4, end: 2.05 }
const HOP_TO_NEAR_CORNER = { start: 3.3, end: 3.8 }
const HOP_HOME = { start: 5.2, end: 5.85 }

const FAR_CORNER = { x: -49.7, y: -27.9 }
const NEAR_CORNER = { x: -53.8, y: 1 }

function readWalk(seconds: number, farCorner: number, nearCorner: number) {
  const toFar = readShare(seconds, HOP_TO_FAR_CORNER)
  const toNear = readShare(seconds, HOP_TO_NEAR_CORNER)
  const toHome = readShare(seconds, HOP_HOME)

  return farCorner * (toFar - toNear) + nearCorner * (toNear - toHome)
}

function readAcross(seconds: number) {
  return readWalk(seconds, FAR_CORNER.x, NEAR_CORNER.x)
}

function readDown(seconds: number) {
  return readWalk(seconds, FAR_CORNER.y, NEAR_CORNER.y)
}

function readHeight(seconds: number) {
  const toFar = readJump(seconds, { ...HOP_TO_FAR_CORNER, height: 30 })
  const toNear = readJump(seconds, { ...HOP_TO_NEAR_CORNER, height: 20 })
  const toHome = readJump(seconds, { ...HOP_HOME, height: 34 })

  return toFar + toNear + toHome
}

function readLanding(seconds: number, landsAt: number) {
  const landing = {
    start: landsAt,
    end: landsAt + 0.6,
    size: -0.1,
    swings: 1.5,
  }

  return readSwing(seconds, landing)
}

const hoppingPin: Moves = {
  moveX: readAcross,
  moveY(seconds) {
    return readDown(seconds) + readHeight(seconds)
  },
  stretch(seconds) {
    const far = readLanding(seconds, HOP_TO_FAR_CORNER.end)
    const near = readLanding(seconds, HOP_TO_NEAR_CORNER.end)
    const home = readLanding(seconds, HOP_HOME.end)

    return 1 + far + near + home
  },
}

const followingShade: Moves = {
  moveX: readAcross,
  moveY: readDown,
  fade(seconds) {
    return 1 + readHeight(seconds) / 50
  },
}

const LEAP = { start: 0, end: 0.52, height: 34 }

const leapingPin: Moves = {
  moveY(seconds) {
    return readJump(seconds, LEAP)
  },
  stretch(seconds) {
    const landing = { start: 0.52, end: 1.2, size: -0.2, swings: 1.5 }

    return 1 + readSwing(seconds, landing)
  },
}

const leapingShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, LEAP) / 50
  },
}

// The paper gives way when the pin comes down.
const givingMap: Moves = {
  stretch(seconds) {
    const push = { start: 0.52, end: 1.2, size: -0.07, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

function MapPicture({ accent, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={givingMap} pivot={MAP_FOOT}>
        <Drawing clip={`${LIT_FOLDS}${SHADED_FOLDS}`}>
          <Paper isDetailed={isDetailed} />
        </Drawing>
      </Moving>

      <Moving answer={leapingShade} story={followingShade}>
        <Drawing>
          <Glow radiusX={17} radiusY={7} strength={0.5} x={155} y={148} />
        </Drawing>
      </Moving>

      <Moving answer={leapingPin} pivot={PIN_TIP} story={hoppingPin}>
        <Drawing>
          <Surface
            color={accent}
            direction="round"
            light={[0.5, 0.18, 0, -0.16]}
            path={PIN}
          />
          <Path d={PIN_EYE_SHADE} fill={SHADE} fillOpacity={0.25} />
          <Surface color={design.accent} light={[0.7, 0.4]} path={PIN_EYE} />
        </Drawing>
      </Moving>
    </>
  )
}

interface PaperProps {
  isDetailed: boolean
}

function Paper({ isDetailed }: PaperProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.76, 0.46]} path={LIT_FOLDS} />
      <Surface color={design.border} light={[0.2, -0.04]} path={SHADED_FOLDS} />

      {isDetailed && <Path d={PARKS} fill={SHADE} fillOpacity={0.09} />}

      <Path
        {...FOLDED_LINE}
        d={RIVER}
        stroke={design.ring}
        strokeOpacity={0.35}
        strokeWidth={9}
      />
      <Road path={MAIN_ROAD} width={5} />
      {isDetailed && <Road path={SIDE_ROADS} width={3.4} />}

      <Path
        d={FOLD_LINES}
        stroke={SHADE}
        strokeOpacity={0.08}
        strokeWidth={1}
      />
      <Path
        {...FOLDED_LINE}
        d={NEAR_EDGE}
        stroke={LIGHT}
        strokeOpacity={0.5}
        strokeWidth={1.4}
      />
    </>
  )
}

interface RoadProps {
  path: string
  width: number
}

// White paper hides a white road, so it has a thin dark side.
function Road({ path, width }: RoadProps) {
  return (
    <>
      <Path
        {...FOLDED_LINE}
        d={path}
        stroke={SHADE}
        strokeOpacity={0.12}
        strokeWidth={width + 1.6}
      />
      <Path
        {...FOLDED_LINE}
        d={path}
        stroke={LIGHT}
        strokeOpacity={0.85}
        strokeWidth={width}
      />
    </>
  )
}

const FOLDED_LINE = { fill: 'none', strokeLinejoin: 'round' } as const

// A pin hops over a folded map, tries two corners and comes back.
export const mapScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [hoppingPin, followingShade],
  answerMoves: [leapingPin, leapingShade, givingMap],
  Picture: MapPicture,
}
