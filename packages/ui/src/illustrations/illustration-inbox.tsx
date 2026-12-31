import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  BARREL,
  DOOR,
  DOOR_DIP,
  DOOR_EDGE,
  FLAG,
  FLAG_EDGE,
  FLAG_KNOB,
  FRONT_RIM,
  INSIDE,
  INSIDE_FLOOR,
  POST_FRONT,
  POST_SHADE,
  POST_SIDE,
  SHADOW,
} from './illustration-inbox-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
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

const FLAG_PIN = { x: 162.8, y: 121 }
const DOOR_FOLD = { x: 112.4, y: 154.9 }
const DOOR_FOLD_TILT = 15.8

const FLAG_TIPS = { start: 1.8, end: 2.4 }
const FLAG_RISES = { start: 5.2, end: 6 }
const FLAG_DOWN = 68

// The flag tips over faster and faster, bounces, and is lifted up again.
const tippingFlag: Moves = {
  turn(seconds) {
    const tip = readShare(seconds, FLAG_TIPS)
    const rise = readSoftShare(seconds, FLAG_RISES)
    const landing = { start: 2.4, end: 3.6, size: -13, swings: 2 }
    const settling = { start: 6, end: 6.9, size: -6, swings: 1.5 }

    const bounce = readSwing(seconds, landing) + readSwing(seconds, settling)

    return FLAG_DOWN * (tip * tip - rise) + bounce
  },
}

const noddingDoor: Moves = {
  stretch(seconds) {
    const nod = { start: 2.4, end: 3.9, size: 0.05, swings: 2 }

    return 1 + readSwing(seconds, nod)
  },
}

// Someone looks once more: the door goes up and falls open again.
const swingingDoor: Moves = {
  stretch(seconds) {
    const lift = readVisit(seconds, {
      leaves: { start: 0, end: 0.24 },
      returns: { start: 0.28, end: 0.56 },
    })

    const landing = { start: 0.56, end: 1.2, size: 0.09, swings: 1.5 }

    return 1 - 0.72 * lift + readSwing(seconds, landing)
  },
}

const shakenFlag: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.5, end: 1.2, size: 16, swings: 2 })
  },
}

function InboxPicture({ accent, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Mailbox />
      </Drawing>

      <Moving answer={shakenFlag} pivot={FLAG_PIN} story={tippingFlag}>
        <Drawing>
          <Surface color={accent} light={[-0.1, -0.3]} path={FLAG_EDGE} />
          <Surface color={accent} light={[0.3, 0.05, -0.05]} path={FLAG} />
        </Drawing>
      </Moving>

      {isDetailed && (
        <Drawing>
          <Surface color={design.ring} light={[0.6, -0.1]} path={FLAG_KNOB} />
        </Drawing>
      )}

      <Moving
        answer={swingingDoor}
        hinge={DOOR_FOLD_TILT}
        pivot={DOOR_FOLD}
        story={noddingDoor}
      >
        <Drawing>
          <Surface
            color={design.border}
            light={[-0.05, -0.3]}
            path={DOOR_EDGE}
          />
          <Surface color={design.border} light={[0.35, 0.65]} path={DOOR} />
          <Surface color={design.border} light={[0.05, 0.3]} path={DOOR_DIP} />
        </Drawing>
      </Moving>
    </>
  )
}

function Mailbox() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.3, 0.05]} path={POST_FRONT} />
      <Surface color={design.border} light={[-0.4, -0.2]} path={POST_SIDE} />
      <Surface direction="down" light={[-0.34, 0]} path={POST_SHADE} />
      <Surface
        color={design.border}
        light={[0.7, 0.5, 0.2, -0.1, -0.3]}
        path={BARREL}
      />
      <Surface color={design.border} light={[0.6, 0.2]} path={FRONT_RIM} />
      <Surface
        color={design.border}
        direction="down"
        light={[-0.62, -0.46]}
        path={INSIDE}
      />
      <Path d={INSIDE_FLOOR} fill={SHADE} fillOpacity={0.12} />
      <Path
        d={FRONT_RIM}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.35}
        strokeWidth={0.8}
      />
    </>
  )
}

// An open mailbox with nothing in it. Its flag tips over and is put up again.
export const inboxScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [tippingFlag, noddingDoor],
  answerMoves: [swingingDoor, shakenFlag],
  Picture: InboxPicture,
}
