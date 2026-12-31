import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BODY,
  COLLAR,
  GROOVE,
  GROOVE_SHINE,
  HANDLE,
  LIP,
  SHADOW,
} from './illustration-bell-outlines'
import { GroundShadow, Surface } from './illustration-light'
import { type Moves, readSwing } from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const BELL_FOOT = { x: 140, y: 181 }
const HALF_RIM = 38

// A bell that leans stands on the side of its rim, so its middle comes up.
function readLift(leaning: number) {
  return -HALF_RIM * Math.sin((Math.abs(leaning) / 180) * Math.PI)
}

function readRocking(seconds: number) {
  return readSwing(seconds, { start: 1.6, end: 5.6, size: 11, swings: 4 })
}

function readRinging(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.15, size: -20, swings: 3 })
}

const rockingBell: Moves = {
  moveY(seconds) {
    return readLift(readRocking(seconds))
  },
  turn: readRocking,
}

const ringingBell: Moves = {
  moveY(seconds) {
    return readLift(readRinging(seconds))
  },
  turn: readRinging,
}

function BellPicture({ accent, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={ringingBell} pivot={BELL_FOOT} story={rockingBell}>
        <Drawing>
          <Surface
            color={design.border}
            direction="across"
            light={[-0.18, 0.12, 0.4, 0.48, 0.34, 0.12, -0.1, -0.28, -0.38]}
            path={LIP}
          />
          <Surface
            color={design.border}
            direction="across"
            light={[-0.06, 0.24, 0.52, 0.6, 0.46, 0.24, 0.02, -0.16, -0.26]}
            path={BODY}
          />
          <Surface direction="down" light={[0.1, 0, 0, -0.14]} path={BODY} />

          {isDetailed && (
            <>
              <Path {...FINE_LINE} d={GROOVE} stroke={SHADE} />
              <Path
                {...FINE_LINE}
                d={GROOVE_SHINE}
                stroke={LIGHT}
                strokeOpacity={0.4}
              />
            </>
          )}

          <Surface
            color={design.switchTrack}
            direction="across"
            light={[0.1, 0.65, 0.3, -0.2]}
            path={COLLAR}
          />
          <Surface
            color={accent}
            direction="across"
            light={[0.08, 0.4, 0.14, 0, -0.14]}
            path={HANDLE}
          />
        </Drawing>
      </Moving>
    </>
  )
}

const FINE_LINE = {
  fill: 'none',
  strokeOpacity: 0.16,
  strokeWidth: 1.6,
} as const

// A hand bell rocks on its rim and comes to rest without a sound.
export const bellScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [rockingBell],
  answerMoves: [ringingBell],
  Picture: BellPicture,
}
