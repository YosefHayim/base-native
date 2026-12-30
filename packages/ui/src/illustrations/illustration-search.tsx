import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import { type Moves, readSwing, readVisit } from './illustration-motion'
import {
  BOARD_SIDE,
  BOARD_TOP,
  GLASS,
  GLASS_SHINE,
  HANDLE,
  HANDLE_SHINE,
  NECK,
  PAGE,
  RING,
  RING_EDGE,
  ROW_LINES,
  ROW_PICTURES,
  SHADOW,
} from './illustration-search-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const HAND = { x: 200, y: 158 }

// The hand goes to the first rows, then to the last ones, then back.
const LOOKS_AT_FIRST_ROWS = {
  leaves: { start: 1.2, end: 2.6 },
  returns: { start: 3.3, end: 4.5 },
}

const LOOKS_AT_LAST_ROWS = {
  leaves: { start: 3.3, end: 4.5 },
  returns: { start: 5.3, end: 6.7 },
}

function readAcross(seconds: number) {
  const first = readVisit(seconds, LOOKS_AT_FIRST_ROWS)
  const last = readVisit(seconds, LOOKS_AT_LAST_ROWS)

  return -38 * first - 46 * last
}

function readDown(seconds: number) {
  const first = readVisit(seconds, LOOKS_AT_FIRST_ROWS)
  const last = readVisit(seconds, LOOKS_AT_LAST_ROWS)

  return 18 * last - 6 * first
}

const searchingGlass: Moves = {
  moveX: readAcross,
  moveY: readDown,
  // It leans into the way it goes.
  turn(seconds) {
    const goesLeft = readVisit(seconds, {
      leaves: { start: 1.2, end: 1.9 },
      returns: { start: 1.9, end: 2.8 },
    })

    const goesHome = readVisit(seconds, {
      leaves: { start: 5.3, end: 6 },
      returns: { start: 6, end: 7 },
    })

    return 7 * goesLeft - 7 * goesHome
  },
}

const searchingShade: Moves = { moveX: readAcross, moveY: readDown }

function shakeNo(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.1, size: -15, swings: 3 })
}

// It shakes its head: nothing here.
const refusingGlass: Moves = {
  moveX: shakeNo,
  turn(seconds) {
    return 0.6 * shakeNo(seconds - 0.05)
  },
}

const refusingShade: Moves = { moveX: shakeNo }

function SearchPicture({ accent, isDetailed }: SceneProps) {
  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Board isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={refusingShade} story={searchingShade}>
        <Drawing>
          <Glow radiusX={38} radiusY={13} strength={0.24} x={148} y={144} />
        </Drawing>
      </Moving>

      <Moving answer={refusingGlass} pivot={HAND} story={searchingGlass}>
        <Glass accent={accent} />
      </Moving>
    </>
  )
}

interface BoardProps {
  isDetailed: boolean
}

function Board({ isDetailed }: BoardProps) {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.3, 0.4, 0.42, 0.44, 0.36, 0.1, -0.12, -0.2]}
        path={BOARD_SIDE}
      />
      <Surface color={design.border} light={[0.6, 0.16]} path={BOARD_TOP} />
      <Surface color={design.accent} light={[0.7, 0.3]} path={PAGE} />
      <Path d={ROW_PICTURES} fill={SHADE} fillOpacity={0.12} />

      {isDetailed && (
        <Path
          d={ROW_LINES}
          stroke={SHADE}
          strokeLinecap="round"
          strokeOpacity={0.13}
          strokeWidth={3.2}
        />
      )}
    </>
  )
}

interface GlassProps {
  accent: string
}

function Glass({ accent }: GlassProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.ring} light={[0.5, 0]} path={NECK} />
      <Surface color={accent} light={[0.25, 0, -0.1]} path={HANDLE} />
      <Path {...SHINE} d={HANDLE_SHINE} strokeOpacity={0.35} />
      <Path d={GLASS} fill={design.ring} fillOpacity={0.22} />
      <Surface light={[0.32, 0.04, -0.1]} path={GLASS} />
      <Surface color={design.border} light={[-0.1, -0.35]} path={RING_EDGE} />
      <Surface color={design.border} light={[0.75, 0.25, -0.05]} path={RING} />
      <Path {...SHINE} d={GLASS_SHINE} strokeOpacity={0.8} />
    </Drawing>
  )
}

const SHINE = {
  fill: 'none',
  stroke: LIGHT,
  strokeLinecap: 'round',
  strokeWidth: 3.4,
} as const

// A magnifying glass looks along the empty rows of a board and finds nothing.
export const searchScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [searchingGlass, searchingShade],
  answerMoves: [refusingGlass, refusingShade],
  Picture: SearchPicture,
}
