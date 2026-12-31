import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BARREL,
  BARREL_HOLLOW,
  BARREL_SIDE,
  BODY,
  BODY_SIDE,
  BUTTON,
  BUTTON_SIDE,
  COLLAR,
  COLLAR_SIDE,
  FLASH,
  GLASS,
  GLASS_CORE,
  GLASS_RING,
  GLASS_SHINE,
  GRIP,
  HUMP,
  HUMP_SIDE,
  SHADOW,
  TUBE,
  TUBE_SIDE,
  WHEEL,
  WHEEL_SIDE,
} from './illustration-camera-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const CAMERA_FOOT = { x: 119, y: 167 }

// The way from the camera to the person looking at it.
const LENS_WAY = { across: -5.3, down: 3.9 }

// The lens comes out, goes back a little too far, and then it is sharp.
function readFocus(seconds: number) {
  const comesOut = readVisit(seconds, {
    leaves: { start: 1.2, end: 2.2 },
    returns: { start: 5.6, end: 6.8 },
  })

  const searches = readVisit(seconds, {
    leaves: { start: 2.5, end: 2.9 },
    returns: { start: 2.9, end: 3.3 },
  })

  return comesOut - 0.5 * searches
}

const focusingLens: Moves = {
  moveX(seconds) {
    return LENS_WAY.across * readFocus(seconds)
  },
  moveY(seconds) {
    return LENS_WAY.down * readFocus(seconds)
  },
}

const pressedButton: Moves = {
  moveY(seconds) {
    const press = readVisit(seconds, {
      leaves: { start: 4, end: 4.15 },
      returns: { start: 4.35, end: 4.6 },
    })

    return 3.6 * press
  },
}

const shiningFlash: Moves = {
  fade(seconds) {
    return (
      readShare(seconds, { start: 4.15, end: 4.2 }) -
      readShare(seconds, { start: 4.25, end: 4.8 })
    )
  },
}

const snappedButton: Moves = {
  moveY(seconds) {
    const press = readVisit(seconds, {
      leaves: { start: 0, end: 0.1 },
      returns: { start: 0.25, end: 0.45 },
    })

    return 3.6 * press
  },
}

const snappedFlash: Moves = {
  fade(seconds) {
    return (
      readShare(seconds, { start: 0.1, end: 0.15 }) -
      readShare(seconds, { start: 0.2, end: 0.8 })
    )
  },
}

const hoppingCamera: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0.1, end: 0.42, height: 6 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.1, size: 3, swings: 2 })
  },
}

// It can't take the picture: the lens jerks in and out and no light comes.
const stuckLens: Moves = {
  moveX(seconds) {
    const jerk = { start: 0, end: 1.1, size: -0.9, swings: 3 }

    return LENS_WAY.across * readSwing(seconds, jerk)
  },
  moveY(seconds) {
    const jerk = { start: 0, end: 1.1, size: -0.9, swings: 3 }

    return LENS_WAY.down * readSwing(seconds, jerk)
  },
}

const standingStill: Moves = {}

function CameraPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  let answeringLens = standingStill

  if (isRefused) {
    answeringLens = stuckLens
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={hoppingCamera} pivot={CAMERA_FOOT}>
        <Body isDetailed={isDetailed} />

        <Moving answer={snappedButton} story={pressedButton}>
          <Drawing>
            <Surface
              color={design.border}
              direction="across"
              light={[0.3, 0.1, -0.3]}
              path={BUTTON_SIDE}
            />
            <Surface color={design.border} light={[0.8, 0.3]} path={BUTTON} />
          </Drawing>
        </Moving>

        <Drawing>
          <Surface
            color={design.switchTrack}
            direction="across"
            light={[0.3, 0.1, -0.3]}
            path={COLLAR_SIDE}
          />
        </Drawing>

        {isRefused == false && (
          <>
            <Moving story={shiningFlash}>
              <FlashLight />
            </Moving>

            <Moving answer={snappedFlash}>
              <FlashLight />
            </Moving>
          </>
        )}

        <Moving answer={answeringLens} story={focusingLens}>
          <Lens accent={accent} accentInk={accentInk} />
        </Moving>
      </Moving>
    </>
  )
}

function FlashLight() {
  return (
    <Drawing>
      <Glow
        color={LIGHT}
        radiusX={30}
        radiusY={26}
        strength={0.95}
        x={155.3}
        y={120.5}
      />
      <Path d={FLASH} fill={LIGHT} />
    </Drawing>
  )
}

interface BodyProps {
  isDetailed: boolean
}

function Body({ isDetailed }: BodyProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        direction="across"
        light={[0.6, 0.6, 0.55, 0.5, 0.45, 0.3, -0.12, -0.3]}
        path={BODY_SIDE}
      />
      <Surface
        color={design.switchTrack}
        direction="across"
        light={[0.3, 0.1, -0.3]}
        path={WHEEL_SIDE}
      />
      <Surface color={design.switchTrack} light={[0.5, 0.05]} path={WHEEL} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.6, 0.5, 0.2, -0.25]}
        path={HUMP_SIDE}
      />
      <Surface color={design.border} light={[0.66, 0.2]} path={HUMP} />
      <Surface color={design.border} light={[0.72, 0.16]} path={BODY} />
      <Surface color={design.switchTrack} light={[0.35, -0.12]} path={GRIP} />

      {isDetailed && (
        <Surface color={design.switchTrack} light={[0.75, 0.2]} path={FLASH} />
      )}

      <Surface color={design.switchTrack} light={[0.3, -0.1]} path={COLLAR} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.35, 0.1, -0.2, -0.4]}
        path={BARREL_SIDE}
      />
      <Surface color={design.border} light={[0.75, 0.3, -0.05]} path={BARREL} />
      <Path d={BARREL_HOLLOW} fill={SHADE} fillOpacity={0.5} />
    </Drawing>
  )
}

interface LensProps {
  accent: string
  accentInk: string
}

function Lens({ accent, accentInk }: LensProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.switchTrack}
        direction="across"
        light={[0.3, 0.05, -0.25, -0.45]}
        path={TUBE_SIDE}
      />
      <Surface color={design.border} light={[0.1, 0.5]} path={TUBE} />
      <Surface color={accent} light={[0.35, 0.1, 0]} path={GLASS} />
      <Path d={GLASS_RING} fill={accentInk} fillOpacity={0.16} />
      <Surface color={accent} light={[0.1, 0.3]} path={GLASS_CORE} />
      <Path
        d={GLASS_SHINE}
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.7}
        strokeWidth={3}
      />
    </Drawing>
  )
}

// A camera looks for something to take a picture of, finds it, and takes it.
export const cameraScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [focusingLens, pressedButton, shiningFlash],
  answerMoves: [
    snappedButton,
    snappedFlash,
    hoppingCamera,
    standingStill,
    stuckLens,
  ],
  Picture: CameraPicture,
}
