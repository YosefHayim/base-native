import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import {
  ARROW_FRONT,
  ARROW_SIDE,
  IN_FRONT_OF_THE_ARROW,
  SHADOW,
  TRAY_INSIDE,
  TRAY_RIM,
  TRAY_SIDE,
} from './illustration-download-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSoftShare,
  readSwing,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const TRAY_FOOT = { x: 140, y: 192 }
const ARROW_MIDDLE = { x: 136, y: 100 }

const FALLS = { start: 1.5, end: 1.9 }
const FALL_DEPTH = 42
const NEXT_ONE_COMES_AT = 4.8

// It falls into the tray, bounces, and is put away. The next one comes down
// from above.
const fallingArrow: Moves = {
  moveY(seconds) {
    if (seconds > NEXT_ONE_COMES_AT) {
      return -38 * (1 - readSoftShare(seconds, { start: 4.9, end: 6.4 }))
    }

    const fall = readShare(seconds, FALLS)
    const bounce = readJump(seconds, { start: 1.9, end: 2.25, height: 11 })
    const smallBounce = readJump(seconds, { start: 2.25, end: 2.45, height: 3 })
    const isPutAway = readSoftShare(seconds, { start: 3.9, end: 4.6 })

    return FALL_DEPTH * fall * fall + bounce + smallBounce + 4 * isPutAway
  },
  fade(seconds) {
    const disappears = readShare(seconds, { start: 4.1, end: 4.6 })
    const appears = readShare(seconds, { start: 4.9, end: 5.7 })

    return 1 - disappears + appears
  },
}

const pushedTray: Moves = {
  stretch(seconds) {
    const push = { start: 1.9, end: 2.8, size: -0.05, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

// It may lie in the tray when it is pressed, so it jumps up and never down.
const jumpingArrow: Moves = {
  moveY(seconds) {
    const jump = readJump(seconds, { start: 0, end: 0.52, height: 24 })
    const bounce = readJump(seconds, { start: 0.52, end: 0.8, height: 7 })

    return jump + bounce
  },
}

const thumpedTray: Moves = {
  stretch(seconds) {
    const push = { start: 0.5, end: 1.2, size: -0.07, swings: 1.5 }

    return 1 + readSwing(seconds, push)
  },
}

// It doesn't fit: it is thrown back up and wobbles.
const refusedArrow: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0, end: 0.6, height: 18 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 20, swings: 2.5 })
  },
}

function DownloadPicture({ accent, isRefused }: SceneProps) {
  let answeringArrow = jumpingArrow

  if (isRefused) {
    answeringArrow = refusedArrow
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={thumpedTray} pivot={TRAY_FOOT} story={pushedTray}>
        <Drawing>
          <TrayWalls />
          <TrayInside />
        </Drawing>

        <Moving
          answer={answeringArrow}
          pivot={ARROW_MIDDLE}
          story={fallingArrow}
        >
          <Arrow accent={accent} />
        </Moving>

        <Drawing clip={IN_FRONT_OF_THE_ARROW}>
          <TrayWalls />
        </Drawing>
      </Moving>
    </>
  )
}

function TrayWalls() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.3, 0.42, 0.46, 0.42, 0.36, 0.05, -0.16, -0.26]}
        path={TRAY_SIDE}
      />
      <Surface color={design.border} light={[0.75, 0.35]} path={TRAY_RIM} />
    </>
  )
}

function TrayInside() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="down"
        light={[-0.16, -0.44]}
        path={TRAY_INSIDE}
      />
      <Glow radiusX={40} radiusY={15} strength={0.4} x={136} y={138} />
    </>
  )
}

interface ArrowProps {
  accent: string
}

function Arrow({ accent }: ArrowProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.3, 0.1, -0.2]} path={ARROW_SIDE} />
      <Path d={ARROW_FRONT} stroke={accent} strokeWidth={1} />
      <Surface color={accent} light={[0.36, 0.1, 0]} path={ARROW_FRONT} />
    </Drawing>
  )
}

// An arrow drops into a tray and is put away. Then the next one comes.
export const downloadScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [fallingArrow, pushedTray],
  answerMoves: [jumpingArrow, thumpedTray, refusedArrow],
  Picture: DownloadPicture,
}
