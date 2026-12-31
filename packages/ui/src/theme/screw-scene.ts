import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  mix,
  readShare,
  settle,
  shake,
  slowDown,
  smoothen,
  toDegrees,
} from './scene-motion'
import {
  layPages,
  type PageBoard,
  type PlacedSceneMoment,
  type SceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
  type UpperPage,
} from './theme-scene/theme-scene'

type Board = Pick<PageBoard, 'angle' | 'x' | 'y' | 'lean'> & {
  // How far the board is lifted off, which shows its edge.
  lift: number
}

const SCENE_SECONDS = 1.6
const LOOSENING_SECONDS = 0.14
const SWING_SECONDS = 0.43
const CATCH_SECONDS = 0.44
const LIFTED_BY_LOOSENING = 1.3
const RELEASE_SECONDS = LOOSENING_SECONDS + SWING_SECONDS
const CAUGHT_ANGLE = -48

const BOARD_CORNER = 30
const EDGE_OF_BOARD = '#c8c8cd'

// The page is a board on one screw, and the button is that screw. The light page
// swings and falls off. Later it's caught again and screwed on.
export const screwScene = makePlayable({
  name: 'screw',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawScrewScene,
})

function drawScrewScene(moment: PlacedSceneMoment): ScenePicture {
  const seconds = readSeconds(moment)
  const { isGettingDark, promise } = moment

  if (isGettingDark) {
    const lightPage = hangPage(findFallingBoard(seconds, moment), moment)

    return {
      pieces: layPages('old', lightPage),
      art: [
        {
          place: 'over-both',
          theme: pickTheme(seconds >= RELEASE_SECONDS + 0.07),
          shapes: drawLooseScrew(seconds, moment),
        },
      ],
    }
  }

  const isPageAway = seconds == 0 && promise.calm < 0.02
  let upperPage: UpperPage = { kind: 'gone' }

  if (isPageAway == false) {
    upperPage = hangPage(findCaughtBoard(seconds, moment), moment)
  }

  return {
    pieces: layPages('new', upperPage),
    art: [
      {
        place: 'over-both',
        theme: pickTheme(seconds < CATCH_SECONDS),
        shapes: drawCatchingScrew(seconds, moment),
      },
    ],
  }
}

function readSeconds({ action }: SceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * SCENE_SECONDS
  }

  return 0
}

function pickTheme(isDark: boolean) {
  if (isDark) {
    return 'dark'
  }

  return 'light'
}

function hangPage(
  { angle, x, y, lean, lift }: Board,
  { button, width, height, action, isGettingDark }: SceneMoment,
): UpperPage {
  const farthest = Math.hypot(width, height)
  const isFallenOut = lean < 0 && y > height + farthest
  let restingTime = 1

  if (isGettingDark) {
    restingTime = 0
  }

  // Lying flat it's a page without round corners again.
  const isAtRest = action.kind == 'pressed' && action.time == restingTime

  if (isFallenOut) {
    return { kind: 'gone' }
  }

  if (isAtRest) {
    return { kind: 'whole' }
  }

  const thickness = 7 * lift

  return {
    kind: 'board',
    pin: button,
    x,
    y,
    angle,
    lean,
    // Lying flat it has the corners of a page again, so nothing looks out behind.
    corner: BOARD_CORNER * lift,
    edge: { x: -thickness * 0.35, y: thickness, color: EDGE_OF_BOARD },
  }
}

// How far a board turns until its middle hangs right below the screw.
function findHangingAngle({ width, height, button }: SceneScreen): number {
  return toDegrees(Math.atan2(button.x - width / 2, height / 2 - button.y))
}

function findSwingAngle(secondsSince: number, hangingAngle: number): number {
  const swing = Math.cos((secondsSince * Math.PI) / 0.38)
  const calmer = Math.exp(-secondsSince * 0.6)

  return -hangingAngle + (hangingAngle + LIFTED_BY_LOOSENING) * calmer * swing
}

function findFallingBoard(seconds: number, moment: SceneMoment): Board {
  const hover = moment.promise.calm
  const hangingAngle = findHangingAngle(moment)
  const still = { x: 0, y: 0, lean: 0 }

  if (seconds < LOOSENING_SECONDS) {
    const loosened = smoothen(seconds / LOOSENING_SECONDS)

    return {
      ...still,
      angle: LIFTED_BY_LOOSENING * loosened - 1.1 * hover,
      lift: Math.max(loosened, hover),
    }
  }

  const swinging = seconds - LOOSENING_SECONDS

  if (swinging < SWING_SECONDS) {
    const angle = findSwingAngle(swinging, hangingAngle)

    return { ...still, angle, lift: 1 }
  }

  const falling = swinging - SWING_SECONDS
  const angleAtRelease = findSwingAngle(SWING_SECONDS, hangingAngle)
  const angleJustBefore = findSwingAngle(SWING_SECONDS - 0.01, hangingAngle)
  const turnPerSecond = (angleAtRelease - angleJustBefore) / 0.01

  return {
    angle: angleAtRelease + turnPerSecond * falling,
    x: -150 * falling,
    y: 5200 * falling ** 2,
    lean: -70 * falling,
    lift: 1,
  }
}

function findCaughtBoard(
  seconds: number,
  { height, promise }: SceneMoment,
): Board {
  if (seconds < CATCH_SECONDS) {
    const rising = readShare(seconds, 0.05, CATCH_SECONDS)
    const stillBelow = (1 - rising) ** 2

    return {
      angle: mix(-75, CAUGHT_ANGLE, rising ** 2),
      x: 36 * rising * (1 - rising) * 4,
      y: (height + 10 - 58 * promise.calm) * stillBelow,
      lean: 16 * (1 - rising),
      lift: 1,
    }
  }

  const secondsSince = seconds - CATCH_SECONDS
  const swung = settle({ secondsSince, calming: 7, swingsPerSecond: 1.5 })

  return {
    angle: CAUGHT_ANGLE * (1 - swung),
    x: 0,
    y: 5 * shake({ secondsSince, calming: 9, swingsPerSecond: 4 }),
    lean: 0,
    lift: Math.min(Math.exp(-secondsSince * 7) * 1.6, 1),
  }
}

function drawLooseScrew(
  seconds: number,
  { button, promise, isMirrored }: PlacedSceneMoment,
): SceneShape[] {
  const unscrewed = smoothen(readShare(seconds, 0, RELEASE_SECONDS))
  const screwedBack = settle({
    secondsSince: seconds - RELEASE_SECONDS,
    calming: 7,
    swingsPerSecond: 1.6,
  })
  const isOut = unscrewed * (1 - screwedBack)
  const comingOut = slowDown(readShare(seconds, 0, 0.12))
  const size = 1 + 0.34 * comingOut * (1 - screwedBack)
  const turning = readShare(
    seconds,
    RELEASE_SECONDS - 0.04,
    RELEASE_SECONDS + 0.24,
  )

  return drawRoundButton({
    place: button,
    isMirrored,
    wide: size,
    high: size,
    rotation: -160 * isOut - 22 * promise.calm,
    turned: smoothen(turning),
  })
}

function drawCatchingScrew(
  seconds: number,
  { button, promise, isMirrored }: PlacedSceneMoment,
): SceneShape[] {
  const secondsSince = seconds - CATCH_SECONDS
  const reaching = smoothen(readShare(seconds, 0, 0.2))
  const calmedDown = settle({ secondsSince, calming: 9, swingsPerSecond: 2 })
  const jolt = shake({ secondsSince, calming: 9, swingsPerSecond: 3 })
  const comingOut = slowDown(readShare(seconds, 0, 0.12))
  const size = 1 + 0.34 * comingOut * (1 - calmedDown) - 0.1 * jolt

  const lettingGo = readShare(seconds, 0.3, CATCH_SECONDS)
  const hookTurn = 26 * (promise.calm + reaching * (1 - lettingGo))
  const isCaught = Number(seconds >= CATCH_SECONDS)
  const screwedOn = settle({ secondsSince, calming: 6, swingsPerSecond: 1.5 })
  const turning = readShare(seconds, CATCH_SECONDS, CATCH_SECONDS + 0.28)

  return drawRoundButton({
    place: button,
    isMirrored,
    wide: size,
    high: size,
    rotation: hookTurn - 70 * isCaught * (1 - screwedOn),
    turned: 1 - smoothen(turning),
  })
}
