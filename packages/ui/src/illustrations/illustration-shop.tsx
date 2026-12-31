import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import { type Moves, readSwing, readVisit } from './illustration-motion'
import {
  ACCENT_SCALLOPS,
  ACCENT_STRIPES,
  AWNING_END,
  AWNING_FOLD,
  AWNING_SHADE,
  CORNERS,
  DOOR,
  DOOR_FRAME,
  DOOR_GLASS,
  FRONT,
  HANDLE,
  PLAIN_SCALLOPS,
  PLAIN_STRIPES,
  RAIL,
  RAIL_SHADE,
  ROOF,
  ROOF_EDGE,
  SHADOW,
  SIDE,
  SIGN,
  SIGN_LINE,
  SIGN_STRING,
  SILL,
  SILL_FRONT,
  STEP,
  STEP_FRONT,
  STEP_SIDE,
  WINDOW,
  WINDOW_FRAME,
  WINDOW_SHINE,
} from './illustration-shop-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const RAIL_MIDDLE = { x: 123.2, y: 111.3 }
const RAIL_TILT = 15.8
const SIGN_NAIL = { x: 150.5, y: 157.4 }

const AWNING_IS_ROLLED_UP = {
  leaves: { start: 1.4, end: 2.6 },
  returns: { start: 4.6, end: 5.8 },
}

// Closing time and opening time: the awning rolls up and comes out again.
const rollingAwning: Moves = {
  stretch(seconds) {
    const settling = { start: 5.8, end: 7, size: 0.07, swings: 2 }
    const isRolledUp = readVisit(seconds, AWNING_IS_ROLLED_UP)

    return 1 - 0.72 * isRolledUp + readSwing(seconds, settling)
  },
}

const leavingShade: Moves = {
  fade(seconds) {
    return 1 - 0.9 * readVisit(seconds, AWNING_IS_ROLLED_UP)
  },
}

const swingingSign: Moves = {
  turn(seconds) {
    const closing = { start: 2.6, end: 4.6, size: 18, swings: 3 }
    const opening = { start: 5.8, end: 7.6, size: -14, swings: 3 }

    return readSwing(seconds, closing) + readSwing(seconds, opening)
  },
}

const bouncingAwning: Moves = {
  stretch(seconds) {
    return 1 + readSwing(seconds, { start: 0, end: 1.2, size: 0.3, swings: 3 })
  },
}

const swungSign: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 34, swings: 2.5 })
  },
}

const SHUTS_AT_ONCE = {
  leaves: { start: 0, end: 0.22 },
  returns: { start: 0.75, end: 1.15 },
}

const shutAwning: Moves = {
  stretch(seconds) {
    return 1 - 0.76 * readVisit(seconds, SHUTS_AT_ONCE)
  },
}

function ShopPicture({ accent, isDetailed, isRefused }: SceneProps) {
  let answeringAwning = bouncingAwning

  if (isRefused) {
    answeringAwning = shutAwning
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <House />
        <ShopWindow />
        <Door isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={swungSign} pivot={SIGN_NAIL} story={swingingSign}>
        <Sign isDetailed={isDetailed} />
      </Moving>

      <Moving story={leavingShade}>
        <Drawing>
          <Surface
            direction="down"
            light={[-0.34, -0.2, 0]}
            path={AWNING_SHADE}
          />
        </Drawing>
      </Moving>

      <Moving
        answer={answeringAwning}
        hinge={RAIL_TILT}
        pivot={RAIL_MIDDLE}
        story={rollingAwning}
      >
        <Awning accent={accent} />
      </Moving>

      <Rail />
    </>
  )
}

function House() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.6, 0.18]} path={FRONT} />
      <Surface color={design.border} light={[-0.1, -0.26]} path={SIDE} />
      <Surface color={design.border} light={[0.74, 0.4]} path={ROOF_EDGE} />
      <Surface color={design.border} light={[-0.22, 0.06]} path={ROOF} />
      <Path d={CORNERS} fill="none" stroke={LIGHT} strokeOpacity={0.5} />
    </>
  )
}

const GLASS_LIGHT = [-0.34, -0.5, -0.24]

function ShopWindow() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.9, 0.6]} path={WINDOW_FRAME} />
      <Surface color={design.border} light={GLASS_LIGHT} path={WINDOW} />
      <Path d={WINDOW_SHINE} fill={LIGHT} fillOpacity={0.16} />
      <Surface color={design.border} light={[0.9, 0.7]} path={SILL} />
      <Surface color={design.border} light={[0.5, 0.2]} path={SILL_FRONT} />
    </>
  )
}

interface FinePartProps {
  isDetailed: boolean
}

function Door({ isDetailed }: FinePartProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.9, 0.6]} path={DOOR_FRAME} />
      <Surface color={design.border} light={[-0.06, -0.18]} path={DOOR} />
      <Surface color={design.border} light={GLASS_LIGHT} path={DOOR_GLASS} />
      <Surface color={design.border} light={[0.7, 0.5]} path={STEP} />
      <Surface color={design.border} light={[0.36, 0.1]} path={STEP_FRONT} />
      <Surface color={design.border} light={[-0.16, -0.26]} path={STEP_SIDE} />

      {isDetailed && (
        <Path
          d={HANDLE}
          stroke={design.ring}
          strokeLinecap="round"
          strokeWidth={2}
        />
      )}
    </>
  )
}

function Sign({ isDetailed }: FinePartProps) {
  const design = useDesign()

  return (
    <Drawing>
      {isDetailed && (
        <Path
          d={SIGN_STRING}
          fill="none"
          stroke={LIGHT}
          strokeLinejoin="round"
          strokeOpacity={0.7}
        />
      )}

      <Surface color={design.accent} light={[0.95, 0.7]} path={SIGN} />

      {isDetailed && (
        <Path
          d={SIGN_LINE}
          stroke={SHADE}
          strokeLinecap="round"
          strokeOpacity={0.4}
          strokeWidth={1.8}
        />
      )}
    </Drawing>
  )
}

interface AwningProps {
  accent: string
}

function Awning({ accent }: AwningProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[-0.2, -0.45]} path={AWNING_END} />
      <Surface color={design.accent} light={[0.9, 0.6]} path={PLAIN_STRIPES} />
      <Surface color={accent} light={[0.36, 0.14]} path={ACCENT_STRIPES} />
      <Surface
        color={design.accent}
        direction="across"
        light={[0.6, 0.2]}
        path={PLAIN_SCALLOPS}
      />
      <Surface
        color={accent}
        direction="across"
        light={[0.2, 0.02]}
        path={ACCENT_SCALLOPS}
      />
      <Path d={AWNING_FOLD} stroke={LIGHT} strokeOpacity={0.35} />
    </Drawing>
  )
}

// The box the awning rolls up into.
function Rail() {
  const design = useDesign()

  return (
    <Drawing>
      <Path {...RAIL_LINE} d={RAIL} stroke={design.border} />
      <Path {...RAIL_LINE} d={RAIL} stroke={LIGHT} strokeOpacity={0.5} />
      <Path
        {...RAIL_LINE}
        d={RAIL_SHADE}
        stroke={SHADE}
        strokeOpacity={0.16}
        strokeWidth={1.2}
      />
    </Drawing>
  )
}

const RAIL_LINE = { strokeLinecap: 'round', strokeWidth: 5.4 } as const

// A small shop at closing time. The awning rolls up, and out again tomorrow.
export const shopScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [rollingAwning, leavingShade, swingingSign],
  answerMoves: [bouncingAwning, swungSign, shutAwning],
  Picture: ShopPicture,
}
