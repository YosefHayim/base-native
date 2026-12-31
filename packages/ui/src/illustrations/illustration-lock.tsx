import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  BODY_FRONT,
  BODY_SIDE,
  DIAL,
  DIAL_HAND,
  DIAL_SCALE,
  FACE,
  FACE_SCALE,
  KNOB,
  KNOB_SHADE,
  SHACKLE,
  SHACKLE_SHADE,
  SHACKLE_SHINE,
  SHADOW,
} from './illustration-lock-outlines'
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

const DIAL_MIDDLE = { x: 132, y: 140 }
const LOCK_FOOT = { x: 134, y: 187 }

// Right, further left, and back to zero, the way you open such a lock.
const turningDial: Moves = {
  turn(seconds) {
    const right = readVisit(seconds, {
      leaves: { start: 1.2, end: 2.1 },
      returns: { start: 2.6, end: 3.9 },
    })

    const left = readVisit(seconds, {
      leaves: { start: 2.6, end: 3.9 },
      returns: { start: 4.4, end: 5.4 },
    })

    return 150 * right - 110 * left
  },
}

// Then it gives the shackle a pull, and it's still shut.
const pulledShackle: Moves = {
  moveY(seconds) {
    const firstPull = readJump(seconds, { start: 5.7, end: 5.95, height: 5 })
    const secondPull = readJump(seconds, { start: 6.05, end: 6.3, height: 5 })

    return firstPull + secondPull
  },
}

const rattlingLock: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 9, swings: 3.5 })
  },
}

const tornShackle: Moves = {
  moveY(seconds) {
    const firstPull = readJump(seconds, { start: 0, end: 0.24, height: 9 })
    const secondPull = readJump(seconds, { start: 0.3, end: 0.54, height: 9 })

    return firstPull + secondPull
  },
}

const slippingDial: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: -34, swings: 2 })
  },
}

function LockPicture({ accent, accentInk, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={rattlingLock} pivot={LOCK_FOOT}>
        <Moving answer={tornShackle} story={pulledShackle}>
          <Shackle />
        </Moving>

        <Drawing>
          <Surface
            color={design.border}
            light={[0.5, 0.2, -0.1, -0.3]}
            path={BODY_SIDE}
          />
          <Surface
            color={design.border}
            light={[0.7, 0.35, 0.08]}
            path={BODY_FRONT}
          />
          <Path
            d={BODY_FRONT}
            fill="none"
            stroke={LIGHT}
            strokeOpacity={0.4}
            strokeWidth={1}
          />
          <Surface color={design.border} light={[0.02, 0.4]} path={FACE} />

          {isDetailed && (
            <Path
              d={FACE_SCALE}
              fill="none"
              stroke={SHADE}
              strokeDasharray="1.5 9.5"
              strokeOpacity={0.34}
              strokeWidth={4}
            />
          )}

          <Glow radiusX={34} strength={0.4} x={136} y={145} />
        </Drawing>

        <Moving answer={slippingDial} pivot={DIAL_MIDDLE} story={turningDial}>
          <Dial accent={accent} accentInk={accentInk} isDetailed={isDetailed} />
        </Moving>

        <Drawing>
          <Path d={KNOB_SHADE} fill={SHADE} fillOpacity={0.24} />
          <Surface
            color={accent}
            direction="round"
            light={[0.5, 0.2, 0, -0.1]}
            path={KNOB}
          />
        </Drawing>
      </Moving>
    </>
  )
}

function Shackle() {
  const design = useDesign()

  return (
    <Drawing>
      <Path
        {...BENT_BAR}
        d={SHACKLE}
        stroke={design.switchTrack}
        strokeWidth={13}
      />
      <Path
        {...BENT_BAR}
        d={SHACKLE}
        stroke={LIGHT}
        strokeOpacity={0.22}
        strokeWidth={8}
      />
      <Path
        {...BENT_BAR}
        d={SHACKLE_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.7}
        strokeWidth={2.6}
      />
      <Path
        {...BENT_BAR}
        d={SHACKLE_SHADE}
        stroke={SHADE}
        strokeOpacity={0.12}
        strokeWidth={2.6}
      />
    </Drawing>
  )
}

interface DialProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Dial({ accent, accentInk, isDetailed }: DialProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.24, 0.06, -0.06]} path={DIAL} />

      {isDetailed && (
        <Path
          d={DIAL_SCALE}
          fill="none"
          stroke={accentInk}
          strokeDasharray="1.4 8.8"
          strokeOpacity={0.4}
          strokeWidth={3}
        />
      )}

      <Path
        d={DIAL_HAND}
        stroke={accentInk}
        strokeLinecap="round"
        strokeWidth={3.6}
      />
    </Drawing>
  )
}

const BENT_BAR = { fill: 'none' } as const

// Someone tries a combination lock. The dial turns, and it stays shut.
export const lockScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [turningDial, pulledShackle],
  answerMoves: [rattlingLock, tornShackle, slippingDial],
  Picture: LockPicture,
}
