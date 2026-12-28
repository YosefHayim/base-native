import { drawEyesInTheDark } from './ninja-figure'
import {
  drawNightTrick,
  isButtonInNight,
  layNightPage,
  NIGHT_SECONDS,
} from './ninja-to-dark'
import {
  DAY_SECONDS,
  drawDayTrick,
  drawEyesOfNight,
  drawFolds,
  isButtonInDay,
  layDayPage,
} from './ninja-to-light'
import { makePlayable } from './playable-scene'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import {
  clamp,
  drawOval,
  readShare,
  readTrack,
  shake,
  smoothen,
} from './scene-motion'
import type {
  PlacedSceneMoment,
  SceneArt,
  ScenePicture,
  SceneShape,
} from './theme-scene'

// A ninja. To the dark, everybody looks at him while his stars change the page
// behind the smoke. To the light, he pulls the night away and is caught.
export const ninjaScene = makePlayable({
  name: 'ninja',
  secondsToDark: NIGHT_SECONDS,
  secondsToLight: DAY_SECONDS,
  secondPress: 'turns-back',
  draw: drawNinjaScene,
})

function drawNinjaScene(moment: PlacedSceneMoment): ScenePicture {
  if (moment.isGettingDark) {
    const seconds = readSeconds(moment, NIGHT_SECONDS)

    return {
      pieces: layNightPage(seconds, moment),
      art: [
        {
          place: 'over-both',
          theme: 'light',
          shapes: drawNightTrick(seconds, moment),
        },
        ...drawButton(seconds, moment),
      ],
    }
  }

  const seconds = readSeconds(moment, DAY_SECONDS)

  return {
    pieces: layDayPage(seconds, moment),
    art: [
      ...drawButton(seconds, moment),
      ...drawDay(seconds, moment),
      {
        place: 'on-old-page',
        theme: 'dark',
        shapes: drawFolds(seconds, moment),
      },
      {
        place: 'on-old-page',
        theme: 'light',
        shapes: drawEyesOfNight(seconds, moment),
      },
    ],
  }
}

function drawDay(seconds: number, moment: PlacedSceneMoment): SceneArt[] {
  const shapes = drawDayTrick(seconds, moment)

  return [{ place: 'on-new-page', theme: 'light', shapes }]
}

function readSeconds({ action }: PlacedSceneMoment, length: number): number {
  if (action.kind == 'pressed') {
    return action.time * length
  }

  return 0
}

// The button

// He looks out of the button before the trick, and is back in it before anybody
// has noticed.
function readHoodShare(seconds: number, moment: PlacedSceneMoment): number {
  const { calm } = moment.promise
  const before = Math.max(calm, readShare(seconds, 0, 0.05))
  const leaves = readShare(seconds, 0.12, 0.22)
  const { returnsAt, opensAt } = findReturn(moment)
  const isBack =
    smoothen(readShare(seconds, returnsAt, returnsAt + 0.08)) *
    (1 - smoothen(readShare(seconds, opensAt, opensAt + 0.14)))

  return Math.max(before * (1 - leaves), isBack)
}

function findReturn({ isGettingDark }: PlacedSceneMoment) {
  if (isGettingDark) {
    return { returnsAt: 1.56, opensAt: 2.02 }
  }

  return { returnsAt: 1.8, opensAt: 2.14 }
}

function drawButton(seconds: number, moment: PlacedSceneMoment): SceneArt[] {
  const { button, isGettingDark, isMirrored } = moment
  const hasChanged = isButtonOnNewPage(seconds, moment)
  const hood = readHoodShare(seconds, moment)
  const knock = shake({
    secondsSince: seconds,
    calming: 12,
    swingsPerSecond: 3.6,
  })
  const calmEnd = 1 - readShare(seconds, 0.5, 0.7)

  const shapes = drawRoundButton({
    place: button,
    turned: Number(isGettingDark == hasChanged),
    isMirrored,
    wide: 1 + knock * 0.14 * calmEnd,
    high: 1 - knock * 0.18 * calmEnd,
  })

  let theme: SceneArt['theme'] = 'dark'

  if (isGettingDark != hasChanged) {
    theme = 'light'
  }

  return [
    { place: 'over-both', theme, shapes },
    {
      place: 'over-both',
      theme: 'light',
      shapes: drawHoodOnButton(hood, seconds, moment),
    },
  ]
}

function isButtonOnNewPage(
  seconds: number,
  moment: PlacedSceneMoment,
): boolean {
  if (moment.isGettingDark) {
    return isButtonInNight(seconds, moment)
  }

  return isButtonInDay(seconds, moment)
}

// A black hood slides over the button like an eyelid, and two eyes look out.
function drawHoodOnButton(
  hood: number,
  seconds: number,
  { button, promise }: PlacedSceneMoment,
): SceneShape[] {
  if (hood <= 0.02) {
    return []
  }

  const radius = SCENE_BUTTON_RADIUS
  const reach = radius + 3
  const isWatching = seconds == 0
  const blink = 1 - readShare(promise.clockSeconds % 2.6, 2.44, 2.52)

  // The sun or the moon stays to be seen below the edge of the hood.
  const clip = {
    left: button.x - reach,
    top: button.y - reach,
    width: reach * 2,
    height: reach * 2 * clamp(hood, 0, 1),
  }
  const glance = readTrack(
    [
      [1.62, 0],
      [1.7, -1],
      [1.82, -1],
      [1.9, 0.6],
    ],
    seconds,
  )

  let look = { x: glance, y: 0.1 }

  if (isWatching) {
    look = promise.look
  }

  const hoodWithEyes: SceneShape[] = [
    { path: drawOval(button, radius + 1.5, radius + 1.5), fill: 'page' },
    { path: drawOval(button, radius, radius), fill: 'ink' },
    ...drawEyesInTheDark({
      middle: { x: button.x, y: button.y },
      scale: 1.28,
      holeOpen: Math.max(blink, 0.14),
      look,
      eyesOpen: 1,
    }),
  ]

  return hoodWithEyes.map(function cutToHood(shape) {
    return { ...shape, clip }
  })
}
