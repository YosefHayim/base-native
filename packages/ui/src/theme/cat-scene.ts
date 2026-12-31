import { keepBetween } from '../device/keep-between'
import { drawCat } from './cat-figure'
import {
  type FlyingSign,
  findCat,
  findFlyingSign,
  findSplash,
  isPawBeforeButton,
  isTailBeforeButton,
  MOON_HOME,
  PUSH_STARTS,
  readCatOut,
  SIGN_IN_WATER,
  SUN_HOME,
} from './cat-story'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  drawOval,
  mix,
  readShare,
  round,
  shake,
  smoothen,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { drawSunAndMoon } from './sun-and-moon'
import {
  layPages,
  type PageName,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
  type UpperPage,
} from './theme-scene/theme-scene'

interface Water {
  level: number
  // How high the waves are, from 0 to 1.
  swell: number
  // Up where the sun fell in, and down where the moon did.
  crest: number
}

const SECONDS_TO_DARK = 1.92
const SECONDS_TO_LIGHT = 2.1

const LINE = 1.5
const SIGN_SCALE = 1.35
const NIGHT_IS_UP = 1.02
const NIGHT_IS_GONE = 0.98
const SPLASH_HEIGHT = 58
const SWELL_WIDTH = 250
const SURFACE_STEP = 10
const BEYOND_THE_EDGE = 20

const DROPS = [
  { across: -300, up: 1900, radius: 5 },
  { across: -120, up: 2300, radius: 3.6 },
  { across: 90, up: 2100, radius: 6 },
  { across: 260, up: 1750, radius: 3.4 },
  { across: -460, up: 1500, radius: 4.2 },
]

// A cat pushes the sun off the button. It falls into the night, and the night
// splashes up. Later her tail knocks the moon down, and the night runs out.
export const catScene = makePlayable({
  name: 'cat',
  secondsToDark: SECONDS_TO_DARK,
  secondsToLight: SECONDS_TO_LIGHT,
  secondPress: 'turns-back',
  draw: drawCatScene,
})

function drawCatScene(moment: PlacedSceneMoment): ScenePicture {
  const seconds = readSeconds(moment)
  const figures = drawCatAtButton(seconds, moment)
  const drops = drawDrops(seconds, moment)
  let nightPage: PageName = 'old'
  let lightPlace: 'on-old-page' | 'on-new-page' = 'on-new-page'
  let darkPlace: 'on-old-page' | 'on-new-page' = 'on-old-page'

  if (moment.isGettingDark) {
    nightPage = 'new'
    lightPlace = 'on-old-page'
    darkPlace = 'on-new-page'
  }

  return {
    pieces: layPages(nightPage, fillWithNight(seconds, moment)),
    art: [
      { place: lightPlace, theme: 'light', shapes: figures },
      { place: lightPlace, theme: 'dark', shapes: drops },
      { place: darkPlace, theme: 'dark', shapes: figures },
    ],
  }
}

function readSeconds({ action, isGettingDark }: PlacedSceneMoment): number {
  if (action.kind != 'pressed') {
    return 0
  }

  if (isGettingDark) {
    return action.time * SECONDS_TO_DARK
  }

  return action.time * SECONDS_TO_LIGHT
}

// The night is water

function fillWithNight(seconds: number, moment: PlacedSceneMoment): UpperPage {
  const { isGettingDark, width } = moment

  if (isGettingDark && seconds <= SIGN_IN_WATER) {
    return { kind: 'gone' }
  }

  if (isGettingDark && seconds >= NIGHT_IS_UP) {
    return { kind: 'whole' }
  }

  if (isGettingDark == false && seconds <= SIGN_IN_WATER) {
    return { kind: 'whole' }
  }

  if (isGettingDark == false && seconds >= NIGHT_IS_GONE) {
    return { kind: 'gone' }
  }

  const surface = listSurface(seconds, moment)
  const heights = surface.map(function readHeight({ y }) {
    return y
  })
  const bottom = moment.height + BEYOND_THE_EDGE

  return {
    kind: 'cut',
    outline: [
      ...surface,
      { x: width + BEYOND_THE_EDGE, y: Math.max(bottom, ...heights) },
      { x: -BEYOND_THE_EDGE, y: Math.max(bottom, ...heights) },
    ],
    phoneCut: {
      kind: 'line',
      through: { x: width / 2, y: Math.max(...heights) },
      arrow: { x: 0, y: 1 },
    },
  }
}

function findWater(seconds: number, moment: PlacedSceneMoment): Water {
  const { height, isGettingDark } = moment
  const scale = findWaveScale(moment)

  if (isGettingDark) {
    const rising = readShare(seconds, SIGN_IN_WATER, NIGHT_IS_UP)

    return {
      level: mix(height + 24, -34, smoothen(rising)),
      swell: Math.sin(rising * Math.PI),
      crest: -SPLASH_HEIGHT * scale,
    }
  }

  const falling = readShare(seconds, SIGN_IN_WATER, NIGHT_IS_GONE)

  return {
    level: mix(-34, height + 34, smoothen(falling)),
    swell: Math.sin(falling * Math.PI),
    crest: SPLASH_HEIGHT * scale,
  }
}

function listSurface(seconds: number, moment: PlacedSceneMoment): Point[] {
  const { width } = moment
  const { level, swell, crest } = findWater(seconds, moment)
  const scale = findWaveScale(moment)
  const splashX = findSplash(moment)
  const splashing = Math.sin(
    readShare(seconds, SIGN_IN_WATER, SIGN_IN_WATER + 0.3) * Math.PI,
  )
  const steps = Math.ceil((width + 2 * BEYOND_THE_EDGE) / SURFACE_STEP)

  return [...Array(steps + 1).keys()].map(function placeOnSurface(step) {
    const x = mix(-BEYOND_THE_EDGE, width + BEYOND_THE_EDGE, step / steps)
    // One wide round hill, like the back of a wave. Rings run away from it.
    const awayFromSplash = Math.abs(x - splashX)
    const sideways = keepBetween(awayFromSplash / (SWELL_WIDTH * scale), 0, 1)
    const hill = ((1 + Math.cos(sideways * Math.PI)) / 2) ** 1.2
    const rings = Math.sin(awayFromSplash / (34 * scale) - seconds * 13)
    const wave = Math.sin(x / (61 * scale) - seconds * 9)

    return {
      x,
      y:
        level +
        crest * splashing * hill +
        6 * scale * splashing * rings +
        10 * scale * swell * wave,
    }
  })
}

// On a large screen the same water has larger waves.
function findWaveScale({ width }: SceneScreen): number {
  return keepBetween(width / 390, 1, 2)
}

function drawDrops(seconds: number, moment: PlacedSceneMoment): SceneShape[] {
  const flying = seconds - SIGN_IN_WATER

  if (moment.isGettingDark == false || flying <= 0 || flying > 0.5) {
    return []
  }

  const { height } = moment
  const splashX = findSplash(moment)
  const scale = findWaveScale(moment)
  const strength = height / 640

  return DROPS.map(function drawDrop({ across, up, radius }) {
    const climbed = up * flying - 2600 * flying ** 2
    const place = {
      x: splashX + across * scale * flying,
      y: height - climbed * strength,
    }

    return {
      path: drawOval(place, radius * scale, radius * scale),
      fill: 'page',
    }
  })
}

// The cat and the button

function drawCatAtButton(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const sign = findFlyingSign(seconds, moment)
  const button = drawButton(seconds, sign, moment)
  const flyingSign = drawFlyingSign(sign, moment.isMirrored)

  if (readCatOut(seconds, moment) < 0.02) {
    return [...button, ...flyingSign]
  }

  const { tail, body, head, paw } = drawCat(findCat(seconds, moment))

  if (isTailBeforeButton(seconds, moment)) {
    return [...body, ...paw, ...head, ...button, ...flyingSign, ...tail]
  }

  if (isPawBeforeButton(seconds, moment)) {
    return [...tail, ...body, ...head, ...button, ...flyingSign, ...paw]
  }

  return [...tail, ...body, ...paw, ...head, ...button, ...flyingSign]
}

function drawButton(
  seconds: number,
  flyingSign: FlyingSign | null,
  { button, isGettingDark, isMirrored }: PlacedSceneMoment,
): SceneShape[] {
  let landsAt = SUN_HOME - 0.06
  let sceneSeconds = SECONDS_TO_LIGHT
  let turned = Number(seconds <= PUSH_STARTS)

  if (isGettingDark) {
    landsAt = MOON_HOME
    sceneSeconds = SECONDS_TO_DARK
    turned = Number(seconds > PUSH_STARTS)
  }

  const landed = shake({
    secondsSince: seconds - landsAt,
    calming: 10,
    swingsPerSecond: 3.2,
  })
  const calmedDown = 1 - readShare(seconds, sceneSeconds - 0.1, sceneSeconds)
  const squeezed = 0.12 * landed * calmedDown

  let signOpacity = 1

  if (flyingSign != null) {
    signOpacity = SIGN_IS_COMING_OPACITY
  }

  return drawRoundButton({
    place: button,
    turned,
    isMirrored,
    wide: 1 + squeezed,
    high: 1 - squeezed,
    signOpacity,
  })
}

// While the real sign is on its way, the button shows a faint one in its place.
const SIGN_IS_COMING_OPACITY = 0.36

// The same sign as in the button, on its way outside.
function drawFlyingSign(
  sign: FlyingSign | null,
  isMirrored: boolean,
): SceneShape[] {
  if (sign == null) {
    return []
  }

  const { disc, rays, rayWidth } = drawSunAndMoon(sign.turned)
  const scale = SIGN_SCALE * sign.size
  const across = scale * (1 - 2 * Number(isMirrored))
  const size = `${round(across)} ${round(scale)}`
  const transform = `translate(${writePoint(sign)}) rotate(${round(sign.rotation)}) scale(${size}) translate(-8 -8)`

  return [
    { path: disc, transform, stroke: 'ink', strokeWidth: LINE / scale },
    { path: rays, transform, stroke: 'ink', strokeWidth: rayWidth / scale },
  ]
}
