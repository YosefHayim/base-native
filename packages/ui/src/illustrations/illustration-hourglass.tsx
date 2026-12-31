import type { ReactNode } from 'react'
import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import {
  growingSand,
  growingTurnedSand,
  rockingGlass,
  runningSand,
  sinkingSand,
  sinkingTurnedSand,
  tappedGlass,
  turningAwayGlass,
  turningBackGlass,
} from './illustration-hourglass-moves'
import {
  BACK_POST,
  GLASS,
  LEFT_POST,
  LOWER_CAP_SIDE,
  LOWER_CAP_TOP,
  LOWER_SAND,
  LOWER_SHINE,
  RIGHT_POST,
  RIGHT_SHINE,
  RUNNING_SAND,
  SHADOW,
  UPPER_CAP_DIP,
  UPPER_CAP_SIDE,
  UPPER_CAP_TOP,
  UPPER_SAND,
  UPPER_SAND_TOP,
  UPPER_SHINE,
} from './illustration-hourglass-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import type { Moves } from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const NECK = { x: 138, y: 107 }
const GLASS_FLOOR = { x: 138, y: 164 }
const FOOT = { x: 138, y: 186 }

function HourglassPicture({ accent, isRefused }: SceneProps) {
  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={rockingGlass} pivot={FOOT}>
        {isRefused && (
          <Moving pivot={FOOT} story={tappedGlass}>
            <Frame>
              <UpperSand accent={accent} />
            </Frame>
          </Moving>
        )}

        {isRefused == false && (
          <>
            <Moving pivot={NECK} story={turningBackGlass}>
              <Frame>
                <FallingSand
                  accent={accent}
                  growing={growingTurnedSand}
                  sinking={sinkingTurnedSand}
                />
              </Frame>
            </Moving>

            <Moving pivot={NECK} story={turningAwayGlass}>
              <Frame>
                <FallingSand
                  accent={accent}
                  growing={growingSand}
                  sinking={sinkingSand}
                />
              </Frame>
            </Moving>
          </>
        )}
      </Moving>
    </>
  )
}

interface FrameProps {
  children: ReactNode
}

function Frame({ children }: FrameProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <Surface
          color={design.border}
          direction="across"
          light={ROUND}
          path={LOWER_CAP_SIDE}
        />
        <Surface
          color={design.border}
          light={[0.76, 0.36]}
          path={LOWER_CAP_TOP}
        />
        <Glow radiusX={34} radiusY={13} strength={0.3} x={140} y={166} />
        <Post path={BACK_POST} />
        <Path d={GLASS} fill={design.ring} fillOpacity={0.2} />
        <Surface
          direction="across"
          light={[0.1, 0.5, 0.2, 0, -0.06]}
          path={GLASS}
        />
      </Drawing>

      {children}

      <Drawing>
        <Path
          d={GLASS}
          fill="none"
          stroke={design.ring}
          strokeOpacity={0.6}
          strokeWidth={1.4}
        />
        <Path {...SHINE} d={UPPER_SHINE} />
        <Path {...SHINE} d={LOWER_SHINE} />
        <Path {...SHINE} d={RIGHT_SHINE} strokeOpacity={0.45} />
        <Post path={LEFT_POST} />
        <Post path={RIGHT_POST} />
        <Surface
          color={design.border}
          direction="across"
          light={ROUND}
          path={UPPER_CAP_SIDE}
        />
        <Surface
          color={design.border}
          light={[0.8, 0.4]}
          path={UPPER_CAP_TOP}
        />
        <Surface
          color={design.border}
          light={[0.3, 0.7]}
          path={UPPER_CAP_DIP}
        />
      </Drawing>
    </>
  )
}

interface PostProps {
  path: string
}

function Post({ path }: PostProps) {
  const design = useDesign()

  return (
    <Surface
      color={design.border}
      direction="across"
      light={[0, 0.5, 0.1, -0.18, -0.3]}
      path={path}
    />
  )
}

interface SandProps {
  accent: string
}

interface FallingSandProps extends SandProps {
  sinking: Moves
  growing: Moves
}

// A heap keeps its shape while it changes: it stretches upward and sideways.
function FallingSand({ accent, sinking, growing }: FallingSandProps) {
  return (
    <>
      <Moving story={runningSand}>
        <Drawing>
          <Path d={RUNNING_SAND} stroke={accent} strokeWidth={2} />
        </Drawing>
      </Moving>

      <Moving pivot={NECK} story={sinking}>
        <Moving hinge={SIDEWAYS} pivot={NECK} story={sinking}>
          <UpperSand accent={accent} />
        </Moving>
      </Moving>

      <Moving pivot={GLASS_FLOOR} story={growing}>
        <Moving hinge={SIDEWAYS} pivot={GLASS_FLOOR} story={growing}>
          <Drawing>
            <Surface
              color={accent}
              direction="across"
              light={SAND}
              path={LOWER_SAND}
            />
          </Drawing>
        </Moving>
      </Moving>
    </>
  )
}

function UpperSand({ accent }: SandProps) {
  return (
    <Drawing>
      <Surface
        color={accent}
        direction="across"
        light={SAND}
        path={UPPER_SAND}
      />
      <Surface color={accent} light={[0.5, 0.3]} path={UPPER_SAND_TOP} />
    </Drawing>
  )
}

const SIDEWAYS = 90
const SAND = [0.16, 0.38, 0.2, 0, -0.1]
const ROUND = [-0.04, 0.26, 0.52, 0.6, 0.44, 0.22, 0, -0.16, -0.26]

const SHINE = {
  fill: 'none',
  stroke: LIGHT,
  strokeLinecap: 'round',
  strokeOpacity: 0.85,
  strokeWidth: 2.4,
} as const

// Sand runs through an hourglass. When it's empty, the glass turns over.
export const hourglassScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [
    turningAwayGlass,
    turningBackGlass,
    sinkingSand,
    growingSand,
    sinkingTurnedSand,
    growingTurnedSand,
    runningSand,
    tappedGlass,
  ],
  answerMoves: [rockingGlass],
  Picture: HourglassPicture,
}
