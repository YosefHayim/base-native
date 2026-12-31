import {
  type Clap,
  cutAlongFront,
  cutPassingWave,
  drawEchoes,
  drawSparks,
  FIRST_CROSSING_SECONDS,
  findSecondsToReach,
  isCrossing,
  SECOND_CROSSING_SECONDS,
} from './clap-sound'
import {
  FALLING_ASLEEP,
  findTouch,
  pickClapStory,
  placeMoon,
  poseKid,
  readMoonLook,
  WAKING_UP,
} from './clap-story'
import { lieDown } from './clapping-kid'
import { findDrawingSize } from './figure-parts'
import { drawMoonBed, type MoonPlace, placeOnMoon } from './moon-bed'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import { readShare, readTrack, round, shake, writePoint } from './scene-motion'
import { drawStickFigure } from './stick-figure'
import type {
  PagePiece,
  PlacedSceneMoment,
  SceneColor,
  ScenePicture,
  SceneShape,
} from './theme-scene/theme-scene'

const MOON_BY_DAY = '#fff1c4'
const MOON_AT_NIGHT = '#ffd979'
const SUN = '#ffc53d'
const STAR = '#ffd979'
const LOOKS_OUT = 0.3
const PROMISE_ENDS_AT = 0.3

// He lies in the moon and claps twice, like for a lamp that listens. The
// light hears the first clap and goes with the second one.
export const clapScene = makePlayable({
  name: 'clap',
  secondsToDark: FALLING_ASLEEP.end,
  secondsToLight: WAKING_UP.end,
  secondPress: 'turns-back',
  draw: drawClapScene,
})

function drawClapScene(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark, promise } = moment
  const story = pickClapStory(isGettingDark)
  const seconds = readSeconds(moment)
  let lookingOut = 0

  if (seconds < PROMISE_ENDS_AT) {
    lookingOut = LOOKS_OUT * promise.calm
  }

  const moon = placeMoon({ screen: moment, story, seconds, lookingOut })
  const firstClap = hearClap(moment, story.firstClap)
  const secondClap = hearClap(moment, story.secondClap)
  const echoes = [...drawEchoes(firstClap), ...drawEchoes(secondClap)]
  const sparks = [...drawSparks(firstClap), ...drawSparks(secondClap)]
  const button = drawButton(moment, firstClap, secondClap)
  const kid = poseKid({
    isGettingDark,
    seconds,
    footSwing: 12 * Math.sin((seconds + promise.clockSeconds) * 4.4),
  })
  const { body, hands } = drawStickFigure(lieDown(moon, kid))
  const look = readMoonLook(story, seconds)

  function drawAll(color: SceneColor, stars: SceneShape[]): SceneShape[] {
    if (moon.out < 0.02) {
      return button
    }

    return [
      ...echoes,
      ...stars,
      ...drawMoonBed(moon, { ...look, color }),
      ...sparks,
      ...body,
      ...hands,
      ...button,
    ]
  }

  const pieces = cutPages(firstClap, secondClap, isGettingDark)

  if (isGettingDark) {
    return {
      pieces,
      art: [
        {
          place: 'on-old-page',
          theme: 'light',
          shapes: drawAll(MOON_BY_DAY, []),
        },
        {
          place: 'on-new-page',
          theme: 'dark',
          shapes: drawAll(MOON_AT_NIGHT, drawStars(moon, seconds)),
        },
      ],
    }
  }

  return {
    pieces,
    art: [
      {
        place: 'on-old-page',
        theme: 'dark',
        shapes: drawAll(MOON_AT_NIGHT, []),
      },
      { place: 'on-new-page', theme: 'light', shapes: drawAll(SUN, []) },
    ],
  }
}

function readSeconds({ action, isGettingDark }: PlacedSceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * pickClapStory(isGettingDark).end
  }

  return 0
}

function hearClap(moment: PlacedSceneMoment, clapSecond: number): Clap {
  const story = pickClapStory(moment.isGettingDark)
  let crossingSeconds = FIRST_CROSSING_SECONDS

  if (clapSecond == story.secondClap) {
    crossingSeconds = SECOND_CROSSING_SECONDS
  }

  return {
    crossingSeconds,
    ...moment,
    startsAt: findTouch(moment, story, clapSecond),
    secondsSince: readSeconds(moment) - clapSecond,
    size: findDrawingSize(moment),
  }
}

function cutPages(
  firstClap: Clap,
  secondClap: Clap,
  isGettingDark: boolean,
): PagePiece[] {
  if (secondClap.secondsSince >= secondClap.crossingSeconds) {
    return [{ page: 'new' }]
  }

  if (isCrossing(secondClap)) {
    return [{ page: 'old' }, { page: 'new', cut: cutAlongFront(secondClap) }]
  }

  if (isCrossing(firstClap)) {
    const oldPage: PagePiece = { page: 'old' }
    const flicker = readFlicker(firstClap)

    // Only a light page can get darker for a moment.
    if (isGettingDark && flicker > 0) {
      oldPage.shade = round(flicker * 0.34)
    }

    return [oldPage, { page: 'new', cut: cutPassingWave(firstClap) }]
  }

  return [{ page: 'old' }]
}

// The lamp hears the sound when it gets there, and stumbles once.
function readFlicker(clap: Clap): number {
  const heardAt = findSecondsToReach(clap, clap.button)

  return readTrack(
    [
      [heardAt, 0],
      [heardAt + 0.05, 1],
      [heardAt + 0.1, 0.45],
      [heardAt + 0.14, 0.8],
      [heardAt + 0.3, 0],
    ],
    clap.secondsSince,
  )
}

function drawButton(
  { button, isGettingDark, isMirrored, promise }: PlacedSceneMoment,
  firstClap: Clap,
  secondClap: Clap,
): SceneShape[] {
  const heardAt = findSecondsToReach(secondClap, button)
  const changed = readShare(secondClap.secondsSince, heardAt, heardAt + 0.3)
  const turned = Math.max(changed, readFlicker(firstClap) * 0.4)
  let moonShare = turned

  if (isGettingDark == false) {
    moonShare = 1 - turned
  }

  // The button gives way when the moon comes home.
  const story = pickClapStory(isGettingDark)
  const secondsSinceHome =
    secondClap.secondsSince + story.secondClap - (story.end - 0.12)
  const swallowed =
    shake({ secondsSince: secondsSinceHome, calming: 9, swingsPerSecond: 4 }) *
    readShare(-secondsSinceHome, -0.12, -0.06)
  let signScale = 1

  if (firstClap.secondsSince == -story.firstClap) {
    signScale = 1 + 0.06 * promise.calm
  }

  return drawRoundButton({
    place: button,
    turned: moonShare,
    isMirrored,
    signScale,
    wide: 1 + swallowed * 0.2,
    high: 1 - swallowed * 0.2,
  })
}

// Only the night has them.
function drawStars(moon: MoonPlace, seconds: number): SceneShape[] {
  return STARS.map(function drawStar({ x, y, size, delay }) {
    const comesAt = FALLING_ASLEEP.secondClap + delay
    const shown = readTrack(
      [
        [comesAt, 0],
        [comesAt + 0.2, 1, 'overshoot'],
        [1.84, 1],
        [2.04, 0],
      ],
      seconds,
    )
    const twinkling = 1 + 0.14 * Math.sin(seconds * 9 + delay * 40)
    const place = writePoint(placeOnMoon(moon, { x, y }))
    const scale = round(moon.scale * size * shown * twinkling)

    return {
      path: STAR_PATH,
      fill: STAR,
      transform: `translate(${place}) scale(${scale})`,
    }
  })
}

const STAR_PATH = 'M0 -4Q0.5 -0.5 4 0Q0.5 0.5 0 4Q-0.5 0.5 -4 0Q-0.5 -0.5 0 -4Z'

const STARS = [
  { x: -30, y: -20, size: 1, delay: 0.14 },
  { x: 30, y: -26, size: 0.7, delay: 0.24 },
  { x: 33, y: 20, size: 0.9, delay: 0.32 },
  { x: -34, y: 12, size: 0.6, delay: 0.4 },
]
