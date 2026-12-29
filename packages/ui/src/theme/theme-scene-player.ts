import { keepBetween } from '../device/keep-between'
import { mix, mixPoints } from './scene-motion'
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
  type SquarePainter,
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
  // Brings the new page next to the old one. False when that isn't possible, or
  // when the pages were closed in the meantime.
  openPages: (request: OpenPagesRequest) => Promise<boolean>
  // Leaves only the page of this theme.
  closePages: (theme: ThemeOfScene) => Promise<void>
  // The same at once, without waiting for anything.
  clear: (theme: ThemeOfScene) => void
}

export interface OpenPagesRequest {
  newTheme: ThemeOfScene
  furtherCopies: { old: number; new: number }
  squarePainter?: SquarePainter | undefined
  // True while a hand still holds the rope. The app must not save this theme.
  isOnlyShown: boolean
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
  // The browser took the pages away, for example in a hidden tab, or something
  // never answered.
  endAtOnce: () => void
  // The button is gone, so nothing may start any more.
  leave: () => void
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

const SAFETY_SECONDS = 1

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
  let latestOpening: object | null = null
  let closingTheme = theme
  let lastSafety: ReturnType<typeof setTimeout> | undefined

  // Whatever never answers, a frozen page is worse than a missing scene. A rope
  // in the hand has no such limit.
  function startLastSafety() {
    const longestSeconds = Math.max(scene.secondsToDark, scene.secondsToLight)
    const playSeconds = longestSeconds * readTimeScale(longestSeconds)

    clearTimeout(lastSafety)
    lastSafety = setTimeout(endAtOnce, (playSeconds + SAFETY_SECONDS) * 1000)
  }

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
      startLastSafety()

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
    startLastSafety()

    // Nobody sees the button any more, so there are no steps to wait for.
    if (stage.measure() == null) {
      openPagesForPress()
    }
  }

  async function openPagesForPress() {
    arePagesOpen = true

    const opening = {}

    latestOpening = opening

    const didOpen = await openBothPages(false)

    if (mode != 'opening' || latestOpening != opening) {
      return
    }

    if (didOpen == false) {
      end(pickOtherTheme(theme))

      return
    }

    mode = 'pressed'
    startLastSafety()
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

    // Where both pages can't be shown, a plain color follows the finger.
    await openBothPages(true)
  }

  function openBothPages(isOnlyShown: boolean) {
    return stage.openPages({
      newTheme: pickOtherTheme(theme),
      furtherCopies: scene.furtherCopies ?? { old: 0, new: 0 },
      squarePainter: scene.squarePainter,
      isOnlyShown,
    })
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
    startLastSafety()

    if (pullPlace.y > screen.height * SHARE_TO_FINISH) {
      mode = 'finishing'
    }
  }

  function followFinger(passed: number, { width, height }: SceneScreen) {
    const frames = passed * 60
    const y = keepBetween(pullPlace.finger.y, 0, height)
    const x = keepBetween(pullPlace.finger.x, 12, width - 12)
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
        const time = keepBetween(seconds / readSceneSeconds(), 0, 1)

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
    closingTheme = lastTheme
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
    clearTimeout(lastSafety)
    mode = 'resting'
    seconds = 0
    isTurningBack = false

    if (isPressWaiting) {
      isPressWaiting = false
      startPress()
    }
  }

  function endAtOnce() {
    if (mode == 'resting') {
      return
    }

    const lastTheme = readLastTheme()

    arePagesOpen = false
    isPressWaiting = false
    promise = RESTING_PROMISE
    rest()
    stage.clear(lastTheme)
  }

  function leave() {
    clearTimeout(lastSafety)
    arePagesOpen = false
    mode = 'resting'
  }

  function readLastTheme(): ThemeOfScene {
    const isGoingOn = mode == 'opening' || mode == 'pressed'
    const isChanging = isGoingOn || mode == 'finishing'

    if (isChanging && isTurningBack == isPressWaiting) {
      return pickOtherTheme(theme)
    }

    if (mode == 'resting') {
      return stage.readAppTheme()
    }

    if (mode == 'closing') {
      return closingTheme
    }

    return theme
  }

  return {
    press,
    pull,
    letGo,
    moveForward,
    endAtOnce,
    leave,
    readLastTheme,

    pointAt(isPointed) {
      isPointedAt = isPointed
    },

    lookAt(place) {
      lookingAt = place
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
