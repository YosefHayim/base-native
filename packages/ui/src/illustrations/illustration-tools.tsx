import { G, Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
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
import {
  BOLT,
  COG_DIP,
  COG_FRONT,
  COG_HUB,
  COG_SIDE_IN_LIGHT,
  COG_SIDE_IN_SHADE,
  NUT,
  SHADOW,
  WRENCH,
  WRENCH_SHADE,
} from './illustration-tools-outlines'

const BOLT_MIDDLE = { x: 112, y: 126 }
const COG_FOOT = { x: 118, y: 182 }

// The far edge and the shade of the wrench are drawn a little aside. Each one
// turns around its own point, so it stays on its side.
const EDGE_ASIDE = 'translate(3 -1.5)'
const EDGE_PIVOT = { x: 115, y: 124.5 }
const SHADE_ASIDE = 'translate(5 7)'
const SHADE_PIVOT = { x: 117, y: 133 }

// A sixth of a round, so the nut looks the same after it.
const ONE_FLAT = 60
const NUT_STARTS_OVER_AT = 7

const TIGHTENS = { start: 1.2, end: 2.4 }
const SWINGS_BACK = { start: 3.2, end: 4.2 }

const OFF_THE_NUT = {
  leaves: { start: 2.8, end: 3.2 },
  returns: { start: 4.3, end: 4.7 },
}

function readWrenchTurn(seconds: number) {
  const tightens = readSoftShare(seconds, TIGHTENS)
  const swingsBack = readSoftShare(seconds, SWINGS_BACK)

  return ONE_FLAT * (tightens - swingsBack)
}

// The wrench slips off along its own handle, which points down after the turn
// and up again when it is back.
function readAcross(seconds: number) {
  return 15 * readVisit(seconds, OFF_THE_NUT)
}

function readDown(seconds: number) {
  const slope = 6 - 17 * readSoftShare(seconds, SWINGS_BACK)

  return slope * readVisit(seconds, OFF_THE_NUT)
}

const turningWrench: Moves = {
  moveX: readAcross,
  moveY: readDown,
  turn: readWrenchTurn,
}

const turningNut: Moves = {
  turn(seconds) {
    if (seconds > NUT_STARTS_OVER_AT) {
      return 0
    }

    return ONE_FLAT * readSoftShare(seconds, TIGHTENS)
  },
}

const tuggedWrench: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.1, size: 22, swings: 2 })
  },
}

const nudgedCog: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.05, end: 1.2, size: 3.5, swings: 2 })
  },
}

// It finds no grip and slides around the nut.
const slippingWrench: Moves = {
  turn(seconds) {
    const slip = readVisit(seconds, {
      leaves: { start: 0, end: 0.18 },
      returns: { start: 0.4, end: 0.75 },
    })

    const rattle = { start: 0.75, end: 1.2, size: -6, swings: 2 }

    return 48 * slip + readSwing(seconds, rattle)
  },
}

const stuckNut: Moves = {}

function ToolsPicture({ accent, isRefused }: SceneProps) {
  const design = useDesign()
  let answeringWrench = tuggedWrench
  let answeringNut = tuggedWrench

  if (isRefused) {
    answeringWrench = slippingWrench
    answeringNut = stuckNut
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={nudgedCog} pivot={COG_FOOT}>
        <Drawing>
          <Cog />
        </Drawing>

        <Moving
          answer={answeringWrench}
          pivot={SHADE_PIVOT}
          story={turningWrench}
        >
          <Drawing>
            <G transform={SHADE_ASIDE}>
              <Path d={WRENCH_SHADE} fill={SHADE} fillOpacity={0.13} />
            </G>
          </Drawing>
        </Moving>

        <Moving
          answer={answeringWrench}
          pivot={EDGE_PIVOT}
          story={turningWrench}
        >
          <Drawing>
            <G transform={EDGE_ASIDE}>
              <Surface color={accent} light={[0.1, -0.2]} path={WRENCH} />
            </G>
          </Drawing>
        </Moving>

        <Moving answer={answeringNut} pivot={BOLT_MIDDLE} story={turningNut}>
          <Drawing>
            <Path d={NUT} fill={design.mutedForeground} />
          </Drawing>
        </Moving>

        <Drawing>
          <Surface color={design.border} light={[0.7, 0.2]} path={BOLT} />
        </Drawing>

        <Moving
          answer={answeringWrench}
          pivot={BOLT_MIDDLE}
          story={turningWrench}
        >
          <Drawing>
            <Surface color={accent} light={[0.34, 0.12, 0.04]} path={WRENCH} />
          </Drawing>
        </Moving>
      </Moving>
    </>
  )
}

function Cog() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        light={[-0.12, -0.3]}
        path={COG_SIDE_IN_SHADE}
      />
      <Surface
        color={design.border}
        light={[0.45, 0.1]}
        path={COG_SIDE_IN_LIGHT}
      />
      <Surface
        color={design.border}
        light={[0.74, 0.4, 0.06]}
        path={COG_FRONT}
      />
      <Path
        d={COG_FRONT}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.4}
        strokeWidth={1}
      />
      <Surface color={design.border} light={[-0.06, 0.34]} path={COG_DIP} />
      <Surface color={design.border} light={[0.6, 0.1]} path={COG_HUB} />
    </>
  )
}

// A wrench gives the nut on a cog one more turn, and goes back to its place.
export const toolsScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [turningWrench, turningNut],
  answerMoves: [tuggedWrench, nudgedCog, slippingWrench, stuckNut],
  Picture: ToolsPicture,
}
