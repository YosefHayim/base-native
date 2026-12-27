import { clamp, mix, mixPoints } from './scene-motion'
import type { Point } from './spread-outlines'
import {
  drawScene,
  FIRST_STEPS_SECONDS,
  findRopeEnd,
  type PlacedScenePicture,
  RESTING_PROMISE,
  type SceneMoment,
  type ScenePromise,
  type SceneScreen,
  type ThemeScene,
} from './theme-scene'

export type ThemeOfScene = 'light' | 'dark'

export interface SceneFrame {
  screen: SceneScreen
  isGettingDark: boolean
  // False while the scene only looks out of the button.
  isPlaying: boolean
  picture: PlacedScenePicture
  ropeEnd: Point | null
}

// What the player needs from the screen. A browser and a phone each have one.
export interface SceneStage {
  // Null when the button left the screen.
  measure: () => SceneScreen | null
  readAppTheme: () => ThemeOfScene
  show: (frame: SceneFrame) => void
  // Brings the new page next to the old one. False when that isn't possible.
  openPages: (
    newTheme: ThemeOfScene,
    furtherCopies: { old: number; new: number },
  ) => Promise<boolean>
  // Leaves only the page of this theme.
  closePages: (theme: ThemeOfScene) => Promise<void>
}

interface ScenePlayerSettings {
  scene: ThemeScene
  stage: SceneStage
  // How many times slower or faster than the scene was made for.
  readTimeScale: (sceneSeconds: number) => number
}

type Mode =
  | 'resting'
  | 'opening'
  | 'pressed'
  | 'pulled'
  | 'finishing'
  | 'rolling-up'
  | 'closing'

interface Pull extends Point {
  speed: number
  finger: Point
}

export interface ScenePlayer {
  press: () => void
  pointAt: (isPointedAt: boolean) => void
  lookAt: (place: Point) => void
  pull: (finger: Point) => void
  letGo: () => void
  // Shows the next picture. False when nothing moves any more.
  moveForward: (seconds: number) => boolean
  // The browser took the pages away, for example in a hidden tab.
  endAtOnce: () => void
  // The theme the running story ends in, for a button that leaves before its end.
  readLastTheme: () => ThemeOfScene
}

const HURRY = 1.6
const TURN_BACK_SPEED = 1.5
const LONGEST_SPRING_STEP = 1 / 30
const CHEER_SECONDS = 0.7
const LOOK_FROM_BUTTON = 18
const NEAREST_LOOK = 26

// A rope let go in the upper third rolls up again.
const SHARE_TO_FINISH = 1 / 3

export function pickOtherTheme(theme: ThemeOfScene): ThemeOfScene {
  if (theme == 'light') {
    return 'dark'
  }

  return 'light'
}

// Decides what happens next: looking out, a press, a pulled rope, and a second
// press in the middle of it. It draws nothing itself.
export function createScenePlayer({
  scene,
  stage,
  readTimeScale,
}: ScenePlayerSettings): ScenePlayer {
  // The theme the story started from.
  let theme = stage.readAppTheme()
  let mode: Mode = 'resting'
  let seconds = 0
  let promise: ScenePromise = RESTING_PROMISE
  let isPointedAt = false
  let isPressWaiting = false
  let isTurningBack = false
  let cheerUntil = 0
  let lookingAt: Point | null = null
  let pullPlace: Pull = { x: 0, y: 0, speed: 0, finger: { x: 0, y: 0 } }
  let arePagesOpen = false

  function readSceneSeconds() {
    if (theme == 'light') {
      return scene.secondsToDark
    }

    return scene.secondsToLight
  }

  function press() {
    if (mode == 'resting') {
      startPress()

      return
    }

    if (mode == 'pressed' && scene.secondPress == 'turns-back') {
      isTurningBack = isTurningBack == false

      return
    }

    if (mode == 'opening' || mode == 'pressed') {
      isPressWaiting = isPressWaiting == false
    }
  }

  // The figure moves at once. The pages are only prepared after its first steps,
  // because no browser can draw while it takes a picture of the page.
  function startPress() {
    theme = stage.readAppTheme()
    mode = 'opening'
    seconds = 0
    isTurningBack = false

    // Nobody sees the button any more, so there are no steps to wait for.
    if (stage.measure() == null) {
      openPagesForPress()
    }
  }

  async function openPagesForPress() {
    arePagesOpen = true

    const didOpen = await openBothPages()

    if (mode != 'opening') {
      return
    }

    if (didOpen == false) {
      arePagesOpen = false
      rest()

      return
    }

    mode = 'pressed'
  }

  async function startPull(finger: Point) {
    const screen = stage.measure()

    if (screen == null || scene.rope == null) {
      return
    }

    theme = stage.readAppTheme()
    mode = 'pulled'
    pullPlace = { x: finger.x, y: 0, speed: 0, finger }
    arePagesOpen = true

    const didOpen = await openBothPages()

    if (didOpen == false) {
      arePagesOpen = false
      rest()
    }
  }

  function openBothPages() {
    return stage.openPages(
      pickOtherTheme(theme),
      scene.furtherCopies ?? { old: 0, new: 0 },
    )
  }

  function pull(finger: Point) {
    if (mode == 'resting') {
      startPull(finger)
    }

    pullPlace.finger = finger
    lookingAt = finger
  }

  function letGo() {
    const screen = stage.measure()

    if (mode != 'pulled' || screen == null) {
      return
    }

    seconds = 0
    mode = 'rolling-up'

    if (pullPlace.y > screen.height * SHARE_TO_FINISH) {
      mode = 'finishing'
    }
  }

  function followFinger(passed: number, { width, height }: SceneScreen) {
    const frames = passed * 60
    const y = clamp(pullPlace.finger.y, 0, height)
    const x = clamp(pullPlace.finger.x, 12, width - 12)
    const newSpeed = (y - pullPlace.y) * 60

    pullPlace = {
      finger: pullPlace.finger,
      speed: mix(pullPlace.speed, newSpeed, followShare(0.3, frames)),
      x: mix(pullPlace.x, x, followShare(0.35, frames)),
      y: mix(pullPlace.y, y, followShare(0.6, frames)),
    }
  }

  function moveForward(passed: number): boolean {
    const screen = stage.measure()

    // While the pages change places, the last picture stays.
    if (mode == 'closing') {
      return true
    }

    if (screen == null) {
      return false
    }

    if (mode == 'resting') {
      theme = stage.readAppTheme()
    }

    promise = movePromise({
      promise,
      passed,
      isWanted: isPointedAt,
      isResting: mode == 'resting',
      isPlaying: mode == 'pressed' || mode == 'opening',
      isCheering: promise.clockSeconds < cheerUntil,
      look: findLook(screen, lookingAt),
    })

    if (mode == 'pulled') {
      followFinger(passed, screen)
    }

    const timeScale = readTimeScale(readSceneSeconds())

    if (mode == 'opening') {
      seconds = Math.min(seconds + passed / timeScale, FIRST_STEPS_SECONDS)
    }

    if (mode == 'pressed') {
      movePress(passed / timeScale)
    }

    if (mode == 'finishing' || mode == 'rolling-up') {
      seconds += passed
    }

    const moment = describeMoment(screen)

    stage.show({
      screen,
      isGettingDark: moment.isGettingDark,
      isPlaying: mode != 'resting',
      picture: drawScene(scene, moment),
      ropeEnd: findRopeEnd(scene, moment),
    })

    const didFirstSteps = mode == 'opening' && seconds == FIRST_STEPS_SECONDS

    if (didFirstSteps && arePagesOpen == false) {
      openPagesForPress()
    }

    endWhenOver(screen)

    return mode != 'resting' || isPromiseMoving(promise, isPointedAt)
  }

  function movePress(passed: number) {
    if (isTurningBack) {
      seconds -= passed * TURN_BACK_SPEED

      return
    }

    seconds += passed * (1 + HURRY * Number(isPressWaiting))
  }

  function describeMoment(screen: SceneScreen): SceneMoment {
    const moment = { ...screen, isGettingDark: theme == 'light', promise }
    const { x, y, speed } = pullPlace

    switch (mode) {
      case 'opening':
      case 'pressed': {
        const time = clamp(seconds / readSceneSeconds(), 0, 1)

        return { ...moment, action: { kind: 'pressed', time } }
      }

      case 'pulled':
        return { ...moment, action: { kind: 'pulled', x, y, speed } }

      case 'finishing':
      case 'rolling-up':
        return { ...moment, action: { kind: mode, x, y, seconds } }

      case 'resting':
      case 'closing':
        return { ...moment, action: { kind: 'resting' } }
    }
  }

  function endWhenOver({ height }: SceneScreen) {
    const { rope } = scene

    if (mode == 'pressed' && seconds >= readSceneSeconds()) {
      promise = { ...RESTING_PROMISE, clockSeconds: promise.clockSeconds }
      isPointedAt = false
      end(pickOtherTheme(theme))
    }

    if (mode == 'pressed' && seconds <= 0 && isTurningBack) {
      end(theme)
    }

    if (rope == null) {
      return
    }

    if (mode == 'rolling-up' && seconds > rope.secondsToRollUp) {
      end(theme)
    }

    if (
      mode == 'finishing' &&
      seconds > rope.readSecondsToFinish(pullPlace.y, height)
    ) {
      cheerUntil = promise.clockSeconds + CHEER_SECONDS
      end(pickOtherTheme(theme))
    }
  }

  // The last picture stays until the page of the right theme is alone.
  async function end(lastTheme: ThemeOfScene) {
    const wasOpen = arePagesOpen

    mode = 'closing'
    arePagesOpen = false

    if (wasOpen || lastTheme != theme) {
      await stage.closePages(lastTheme)
    }

    if (mode != 'closing') {
      return
    }

    rest()
  }

  function rest() {
    mode = 'resting'
    seconds = 0
    isTurningBack = false

    if (isPressWaiting) {
      isPressWaiting = false
      startPress()
    }
  }

  function endAtOnce() {
    if (arePagesOpen == false) {
      return
    }

    arePagesOpen = false
    isPressWaiting = false
    promise = RESTING_PROMISE
    rest()
  }

  return {
    press,
    pull,
    letGo,
    moveForward,
    endAtOnce,

    pointAt(isPointed) {
      isPointedAt = isPointed
    },

    lookAt(place) {
      lookingAt = place
    },

    readLastTheme() {
      const isGoingOn = mode == 'opening' || mode == 'pressed'
      const isChanging = isGoingOn || mode == 'finishing'

      if (isChanging && isTurningBack == isPressWaiting) {
        return pickOtherTheme(theme)
      }

      if (mode == 'resting' || mode == 'closing') {
        return stage.readAppTheme()
      }

      return theme
    },
  }
}

// The same movement on screens that draw more or fewer than 60 pictures.
function followShare(shareOfOneFrame: number, frames: number): number {
  return 1 - (1 - shareOfOneFrame) ** frames
}

function findLook({ button }: SceneScreen, place: Point | null): Point {
  if (place == null) {
    return RESTING_PROMISE.look
  }

  const awayX = place.x - button.x
  const awayY = place.y - button.y + LOOK_FROM_BUTTON
  const distance = Math.max(Math.hypot(awayX, awayY), NEAREST_LOOK)

  return { x: awayX / distance, y: awayY / distance }
}

interface PromiseMovement {
  promise: ScenePromise
  passed: number
  isWanted: boolean
  isResting: boolean
  isPlaying: boolean
  isCheering: boolean
  look: Point
}

function movePromise({
  promise,
  passed,
  isWanted,
  isResting,
  isPlaying,
  isCheering,
  look,
}: PromiseMovement): ScenePromise {
  const clockSeconds = promise.clockSeconds + passed
  const calmGoal = Number(isWanted && isPlaying == false)
  const calm = mix(promise.calm, calmGoal, 1 - Math.exp(-passed * 13))

  // A playing scene starts from where the springs were, so they wait.
  if (isPlaying) {
    return { ...promise, calm, clockSeconds, isCheering }
  }

  const step = Math.min(passed, LONGEST_SPRING_STEP)
  const isWatching = isWanted || isCheering || isResting == false
  const isRopeWanted = isWanted && isResting

  const springSpeed =
    promise.springSpeed +
    ((Number(isWatching) - promise.spring) * 260 - promise.springSpeed * 21) *
      step

  const heavySpeed =
    promise.heavySpeed +
    ((Number(isRopeWanted) - promise.heavySpring) * 150 -
      promise.heavySpeed * 15) *
      step

  return {
    calm,
    springSpeed,
    spring: Math.max(promise.spring + springSpeed * step, 0),
    heavySpeed,
    heavySpring: promise.heavySpring + heavySpeed * step,
    look: mixPoints(promise.look, look, Math.min(passed * 11, 1)),
    clockSeconds,
    isCheering,
  }
}

function isPromiseMoving(promise: ScenePromise, isWanted: boolean): boolean {
  const { calm, spring, heavySpring, isCheering } = promise
  const isOut = calm > 0.004 || spring > 0.004 || Math.abs(heavySpring) > 0.004

  return isWanted || isCheering || isOut
}
