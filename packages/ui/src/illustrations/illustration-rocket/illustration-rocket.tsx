import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  burningFlame,
  flyingRocket,
  hoppingRocket,
  hoppingShade,
  leftSmoke,
  nearingShade,
  rightSmoke,
  stuckRocket,
} from './illustration-rocket-moves'
import {
  BODY,
  FLAME,
  FLAME_HEART,
  FRONT_FIN,
  FRONT_FIN_SIDE,
  LEFT_FIN,
  LEFT_FIN_EDGE,
  LEFT_SMOKE,
  LOWER_SEAM,
  NOSE,
  NOZZLE,
  PAD_RING,
  PAD_SIDE,
  PAD_TOP,
  RIGHT_FIN,
  RIGHT_FIN_EDGE,
  RIGHT_SMOKE,
  SEAM,
  SHADOW,
  WINDOW,
  WINDOW_RIM,
  WINDOW_SHINE,
} from './illustration-rocket-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const ROCKET_FOOT = { x: 140, y: 172 }
const FLAME_ROOT = { x: 140, y: 160 }

function RocketPicture({ accent, isDetailed, isRefused }: SceneProps) {
  let answeringRocket = hoppingRocket

  if (isRefused) {
    answeringRocket = stuckRocket
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Pad />
      </Drawing>

      <Moving answer={hoppingShade} story={nearingShade}>
        <Drawing>
          <Glow radiusX={42} radiusY={16} strength={0.42} x={144} y={172} />
        </Drawing>
      </Moving>

      <Moving answer={answeringRocket} pivot={ROCKET_FOOT} story={flyingRocket}>
        <Moving pivot={FLAME_ROOT} story={burningFlame}>
          <Flame />
        </Moving>

        <Rocket accent={accent} isDetailed={isDetailed} />
      </Moving>

      <Moving story={leftSmoke}>
        <Smoke puffs={LEFT_SMOKE} />
      </Moving>

      <Moving story={rightSmoke}>
        <Smoke puffs={RIGHT_SMOKE} />
      </Moving>
    </>
  )
}

function Pad() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.05, 0.4, 0.45, 0.3, 0, -0.2, -0.28]}
        path={PAD_SIDE}
      />
      <Surface color={design.border} light={[0.7, 0.3]} path={PAD_TOP} />
      <Path
        d={PAD_RING}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.1}
        strokeWidth={1.4}
      />
    </>
  )
}

function Flame() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.ring}
        direction="down"
        light={[-0.1, 0.4]}
        path={FLAME}
      />
      <Path d={FLAME_HEART} fill={LIGHT} fillOpacity={0.4} />
    </Drawing>
  )
}

interface SmokeProps {
  puffs: readonly string[]
}

function Smoke({ puffs }: SmokeProps) {
  const design = useDesign()

  return (
    <Drawing>
      {puffs.map(function insertPuff(puff) {
        return (
          <Surface
            key={puff}
            color={design.border}
            direction="round"
            light={[0.8, 0.45, 0, -0.16]}
            path={puff}
          />
        )
      })}
    </Drawing>
  )
}

interface RocketProps {
  accent: string
  isDetailed: boolean
}

function Rocket({ accent, isDetailed }: RocketProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.viewerControl}
        direction="across"
        light={[0.05, 0.3, 0.1, 0]}
        path={NOZZLE}
      />
      <Surface
        color={design.border}
        light={[-0.2, -0.3]}
        path={LEFT_FIN_EDGE}
      />
      <Surface color={design.border} light={[0.6, 0.1]} path={LEFT_FIN} />
      <Surface
        color={design.border}
        light={[-0.4, -0.5]}
        path={RIGHT_FIN_EDGE}
      />
      <Surface color={design.border} light={[-0.08, -0.26]} path={RIGHT_FIN} />

      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={BODY}
      />
      <Surface direction="down" light={[-0.1, 0, 0, -0.14]} path={BODY} />
      <Surface
        color={accent}
        direction="across"
        light={[0.1, 0.36, 0.2, 0.04, -0.1, -0.16]}
        path={NOSE}
      />

      {isDetailed && (
        <>
          <Path {...FINE_LINE} d={SEAM} stroke={LIGHT} strokeOpacity={0.6} />
          <Path {...FINE_LINE} d={LOWER_SEAM} stroke={SHADE} />
        </>
      )}

      <Surface
        color={design.switchTrack}
        light={[0.7, -0.1]}
        path={WINDOW_RIM}
      />
      <Surface color={design.viewerControl} light={[0, 0.24]} path={WINDOW} />
      <Path
        d={WINDOW_SHINE}
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.7}
        strokeWidth={2}
      />

      <Surface color={design.border} light={[0.75, 0.3]} path={FRONT_FIN} />
      <Surface
        color={design.border}
        light={[-0.15, -0.3]}
        path={FRONT_FIN_SIDE}
      />
    </Drawing>
  )
}

const ROUND = [-0.06, 0.24, 0.52, 0.6, 0.46, 0.24, 0.02, -0.16, -0.26]

const FINE_LINE = {
  fill: 'none',
  strokeOpacity: 0.14,
  strokeWidth: 1.4,
} as const

// A small rocket trembles, rises over its pad, and sets itself down again.
export const rocketScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [flyingRocket, burningFlame, leftSmoke, rightSmoke, nearingShade],
  answerMoves: [hoppingRocket, stuckRocket, hoppingShade],
  Picture: RocketPicture,
}
