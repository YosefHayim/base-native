import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import { type Moves, readSwing, readVisit } from './illustration-motion'
import {
  BACK_PICTURE,
  BACK_PRINT,
  BACK_PRINT_EDGE,
  CAPTION,
  FAR_HILL,
  FRONT_PRINT,
  FRONT_PRINT_EDGE,
  MIDDLE_PICTURE,
  MIDDLE_PRINT,
  MIDDLE_PRINT_EDGE,
  NEAR_HILL,
  SHADOW,
  SKY,
  SUN,
} from './illustration-photos-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

// Each print stands on the corner it tips over.
const FRONT_CORNER = { x: 87.9, y: 168.2 }
const MIDDLE_CORNER = { x: 159.2, y: 183.3 }
const BACK_CORNER = { x: 163.2, y: 185.3 }

function readFan(seconds: number) {
  const opens = readVisit(seconds, {
    leaves: { start: 5.4, end: 6.4 },
    returns: { start: 7.3, end: 8.2 },
  })

  return (
    opens + readSwing(seconds, { start: 8.2, end: 9, size: -0.1, swings: 1 })
  )
}

const openingFront: Moves = {
  turn(seconds) {
    return -7 * readFan(seconds)
  },
}

const openingMiddle: Moves = {
  turn(seconds) {
    return 4 * readFan(seconds)
  },
}

const openingBack: Moves = {
  turn(seconds) {
    return 11 * readFan(seconds)
  },
}

// In the photo the day passes: the sun goes down behind the hills and comes
// up again.
const wanderingSun: Moves = {
  moveY(seconds) {
    return (
      34 *
      readVisit(seconds, {
        leaves: { start: 1.2, end: 2.8 },
        returns: { start: 3.4, end: 5 },
      })
    )
  },
}

function readQuickFan(seconds: number) {
  const opens = readVisit(seconds, {
    leaves: { start: 0, end: 0.28 },
    returns: { start: 0.45, end: 0.8 },
  })

  const settling = { start: 0.8, end: 1.2, size: -0.12, swings: 1 }

  return opens + readSwing(seconds, settling)
}

const fanningFront: Moves = {
  turn(seconds) {
    return -8 * readQuickFan(seconds)
  },
}

const fanningMiddle: Moves = {
  turn(seconds) {
    return 5 * readQuickFan(seconds)
  },
}

const fanningBack: Moves = {
  turn(seconds) {
    return 14 * readQuickFan(seconds)
  },
}

// The photo couldn't be shown: its sun goes out for a moment.
const fadedSun: Moves = {
  fade(seconds) {
    const goesOut = readVisit(seconds, {
      leaves: { start: 0, end: 0.2 },
      returns: { start: 0.7, end: 1.15 },
    })

    return 1 - goesOut
  },
}

const shakenPrint: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.1, size: -7, swings: 3 })
  },
}

const standingSun: Moves = {}

function PhotosPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  let answeringFront = fanningFront
  let answeringSun = standingSun

  if (isRefused) {
    answeringFront = shakenPrint
    answeringSun = fadedSun
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={fanningBack} pivot={BACK_CORNER} story={openingBack}>
        <Print
          edge={BACK_PRINT_EDGE}
          light={[0.3, -0.05]}
          paper={BACK_PRINT}
          picture={BACK_PICTURE}
        />
      </Moving>

      <Moving
        answer={fanningMiddle}
        pivot={MIDDLE_CORNER}
        story={openingMiddle}
      >
        <Print
          edge={MIDDLE_PRINT_EDGE}
          light={[0.45, 0.08]}
          paper={MIDDLE_PRINT}
          picture={MIDDLE_PICTURE}
        />
      </Moving>

      <Moving answer={answeringFront} pivot={FRONT_CORNER} story={openingFront}>
        <Drawing>
          <Surface
            color={design.border}
            light={[0.1, -0.2, -0.3]}
            path={FRONT_PRINT_EDGE}
          />
          <Surface
            color={design.border}
            light={[0.82, 0.42]}
            path={FRONT_PRINT}
          />
          <Surface color={accent} light={[0.32, 0.08, 0]} path={SKY} />
        </Drawing>

        <Moving answer={answeringSun} story={wanderingSun}>
          <Drawing>
            <Path d={SUN} fill={accentInk} />
          </Drawing>
        </Moving>

        <Drawing>
          <Surface
            color={design.switchTrack}
            light={[0.1, -0.15]}
            path={FAR_HILL}
          />
          <Surface color={design.border} light={[0.6, 0.05]} path={NEAR_HILL} />

          {isDetailed && (
            <Path
              d={CAPTION}
              stroke={SHADE}
              strokeLinecap="round"
              strokeOpacity={0.14}
              strokeWidth={3}
            />
          )}
        </Drawing>
      </Moving>
    </>
  )
}

interface PrintProps {
  paper: string
  edge: string
  picture: string
  light: readonly number[]
}

function Print({ paper, edge, picture, light }: PrintProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.1, -0.2, -0.3]} path={edge} />
      <Surface color={design.border} light={light} path={paper} />
      <Surface
        color={design.switchTrack}
        light={[0.12, -0.12]}
        path={picture}
      />
    </Drawing>
  )
}

// Three prints. In the front one the sun goes down and comes up again, then
// they open like a fan.
export const photosScene: IllustrationScene = {
  roundSeconds: 9.5,
  storyMoves: [wanderingSun, openingFront, openingMiddle, openingBack],
  answerMoves: [
    fanningFront,
    fanningMiddle,
    fanningBack,
    standingSun,
    fadedSun,
    shakenPrint,
  ],
  Picture: PhotosPicture,
}
