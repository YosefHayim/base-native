import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BEAN,
  BEAN_LINE,
  COFFEE,
  CUP,
  CUP_FOOT,
  CUP_OPENING,
  LEFT_STEAM,
  LID_DIP,
  LID_HOLE,
  LID_RIM,
  LID_SHADE,
  LID_TOP,
  LID_WALL,
  RIGHT_STEAM,
  SHADOW,
  SLEEVE,
  SLEEVE_EDGE,
} from './illustration-coffee-outlines'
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

const CUP_FOOT_MIDDLE = { x: 136, y: 182 }
const LID_HINGE = { x: 99, y: 84 }

// Steam starts in the middle of its way, so the picture has steam when it
// stands still.
function readSteamShare(seconds: number, secondsUp: number) {
  return (seconds / secondsUp + 0.5) % 1
}

const slowSteam: Moves = {
  moveY(seconds) {
    return 9 - 18 * readSteamShare(seconds, 4)
  },
  fade(seconds) {
    return Math.sin(readSteamShare(seconds, 4) * Math.PI)
  },
}

const quickSteam: Moves = {
  moveY(seconds) {
    return 7 - 14 * readSteamShare(seconds, 8 / 3)
  },
  fade(seconds) {
    return Math.sin(readSteamShare(seconds, 8 / 3) * Math.PI)
  },
}

// The steam pushes the lid up on one side, and it falls shut.
const liftedLid: Moves = {
  turn(seconds) {
    const isOpen = readVisit(seconds, {
      leaves: { start: 3, end: 3.8 },
      returns: { start: 4.9, end: 5.2 },
    })

    const rattling = { start: 5.2, end: 6, size: -2.4, swings: 2 }

    return -13 * isOpen + readSwing(seconds, rattling)
  },
}

const poppingLid: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0.08, end: 0.62, height: 20 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: -7, swings: 2 })
  },
}

const nudgedCup: Moves = {
  stretch(seconds) {
    const push = { start: 0, end: 0.9, size: -0.05, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

const shakingCup: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 7, swings: 4 })
  },
}

const STAYS_SHUT: Moves = {}

function CoffeePicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringCup = nudgedCup
  let answeringLid = poppingLid
  let storyOfTheLid = liftedLid

  // Cold coffee has no steam to push the lid.
  if (isRefused) {
    answeringCup = shakingCup
    answeringLid = STAYS_SHUT
    storyOfTheLid = STAYS_SHUT
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={answeringCup} pivot={CUP_FOOT_MIDDLE}>
        <Cup accent={accent} accentInk={accentInk} isDetailed={isDetailed} />

        <Moving answer={answeringLid} pivot={LID_HINGE} story={storyOfTheLid}>
          <Lid />

          {isRefused == false && (
            <>
              <Moving story={slowSteam}>
                <Steam path={LEFT_STEAM} />
              </Moving>

              <Moving story={quickSteam}>
                <Steam path={RIGHT_STEAM} />
              </Moving>
            </>
          )}
        </Moving>
      </Moving>
    </>
  )
}

interface CupProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Cup({ accent, accentInk, isDetailed }: CupProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[-0.3, -0.1]} path={CUP_OPENING} />
      <Surface color={design.viewerControl} light={[0, 0.2]} path={COFFEE} />
      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={CUP}
      />
      <Surface direction="down" light={[0, 0, -0.1]} path={CUP} />
      <Surface direction="down" light={[-0.26, 0]} path={LID_SHADE} />
      <Path
        d={CUP_FOOT}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.12}
        strokeWidth={1.4}
      />

      <Surface
        color={accent}
        direction="across"
        light={[0.06, 0.3, 0.24, 0.08, 0, -0.1, -0.16]}
        path={SLEEVE}
      />
      <Path
        d={SLEEVE_EDGE}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.35}
        strokeWidth={1.2}
      />

      {isDetailed && (
        <>
          <Path d={BEAN} fill={accentInk} fillOpacity={0.9} />
          <Path
            d={BEAN_LINE}
            fill="none"
            stroke={accent}
            strokeLinecap="round"
            strokeWidth={2.2}
          />
        </>
      )}
    </Drawing>
  )
}

function Lid() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={LID_RIM}
      />
      <Surface
        color={design.border}
        direction="across"
        light={[0.2, 0.6, 0.76, 0.6, 0.3, 0.04, -0.1]}
        path={LID_WALL}
      />
      <Surface color={design.border} light={[0.8, 0.5]} path={LID_TOP} />
      <Surface color={design.border} light={[-0.06, 0.5]} path={LID_DIP} />
      <Path d={LID_HOLE} fill={SHADE} fillOpacity={0.6} />
    </Drawing>
  )
}

interface SteamProps {
  path: string
}

// Not every phone can blur a drawing, so the edge is built from thin layers.
function Steam({ path }: SteamProps) {
  const design = useDesign()

  return (
    <Drawing>
      {STEAM_WIDTHS.map(function insertLine(width) {
        return (
          <Path
            key={width}
            d={path}
            fill="none"
            stroke={design.ring}
            strokeLinecap="round"
            strokeOpacity={0.08}
            strokeWidth={width}
          />
        )
      })}
    </Drawing>
  )
}

const STEAM_WIDTHS = [14, 12.4, 10.8, 9.2, 7.6, 6, 4.4, 2.8]

const ROUND = [-0.04, 0.26, 0.52, 0.6, 0.44, 0.22, 0, -0.16, -0.26]

// Steam lifts the lid of a cup to go, and the lid falls shut again.
export const coffeeScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [slowSteam, quickSteam, liftedLid],
  answerMoves: [nudgedCup, poppingLid, shakingCup],
  Picture: CoffeePicture,
}
