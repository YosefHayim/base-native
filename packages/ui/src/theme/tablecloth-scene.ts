import { keepBetween } from '../device/keep-between'
import { drawOnEveryPage } from './figure-on-pages'
import { placeKid } from './kid-stance'
import {
  drawMagician,
  drawTopHat,
  findHat,
  type Magician,
} from './magician-figure'
import { makePlayable } from './playable-scene'
import {
  drawOval,
  readShare,
  readTrack,
  round,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { findStickJoints } from './stick-figure'
import { drawStoryButton, pickThemes } from './story-button'
import {
  findHatOnButton,
  findTable,
  HAT_ON_BUTTON_SCALE,
  pickTableclothStory,
  placeFlyingHat,
  placeMagician,
  placeTower,
  TABLECLOTH_TO_DARK,
  TABLECLOTH_TO_LIGHT,
  type TableclothStory,
} from './tablecloth/story'
import {
  cutBehindHem,
  drawHem,
  drawUnfolding,
  pullHem,
  unfoldCloth,
} from './tablecloth/tablecloth'
import { drawTeaTower } from './tea-tower'
import {
  layPages,
  type PagePiece,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneShape,
} from './theme-scene/theme-scene'

// A magician pulls the page away like a tablecloth, and what stood on it still
// stands. He brings the light back out of his empty hat.
export const tableclothScene = makePlayable({
  name: 'tablecloth',
  secondsToDark: TABLECLOTH_TO_DARK.end,
  secondsToLight: TABLECLOTH_TO_LIGHT.end,
  secondPress: 'turns-back',
  draw: drawTableclothScene,
})

function drawTableclothScene(moment: PlacedSceneMoment): ScenePicture {
  const story = pickTableclothStory(moment.isGettingDark)
  const seconds = readSeconds(moment, story)
  const magician = placeMagician(seconds, story, moment)
  const cloth = drawCloth(seconds, story, moment)
  const button = drawStoryButton(
    { ...story, seconds, homeAt: story.hatHome.end - 0.04 },
    moment,
  )

  const { pieces } = cloth
  const { oldTheme } = pickThemes(moment)

  const stage: SceneArt = {
    place: 'over-both',
    theme: 'light',
    shapes: [
      ...drawShadows(seconds, story, moment),
      ...drawTeaTower(placeTower(seconds, story, moment)),
    ],
  }
  const figure = drawOnStage(magician, seconds, story, moment)
  const smallCloth: SceneArt = {
    place: 'over-both',
    theme: oldTheme,
    shapes: drawClothInHand(magician, seconds, story),
  }
  const hat = drawHatAlone(magician, seconds, story, moment)

  return {
    pieces,
    art: [
      cloth.art,
      stage,
      ...drawOnEveryPage(figure, pieces, moment),
      smallCloth,
      ...button,
      ...drawOnEveryPage(hat, pieces, moment),
    ],
  }
}

function readSeconds({ action }: PlacedSceneMoment, { end }: TableclothStory) {
  if (action.kind == 'pressed') {
    return action.time * end
  }

  return 0
}

// The page

function drawCloth(
  seconds: number,
  story: TableclothStory,
  moment: PlacedSceneMoment,
): { pieces: PagePiece[]; art: SceneArt } {
  const share = readShare(seconds, story.cloth.start, story.cloth.end)
  const { oldTheme, newTheme } = pickThemes(moment)

  if (share == 0) {
    const art: SceneArt = {
      place: 'on-old-page',
      theme: oldTheme,
      shapes: drawPinch(seconds, story, moment),
    }

    return { pieces: layPages('old', { kind: 'whole' }), art }
  }

  if (share == 1) {
    const art: SceneArt = { place: 'on-new-page', theme: newTheme, shapes: [] }

    return { pieces: layPages('new', { kind: 'whole' }), art }
  }

  if (moment.isGettingDark) {
    const hem = pullHem(share ** 1.5, findHandsAtRest(story, moment), moment)

    return {
      pieces: layPages('old', cutBehindHem(hem, moment)),
      art: { place: 'on-old-page', theme: oldTheme, shapes: drawHem(hem) },
    }
  }

  const hat = findOpenHat(seconds, story, moment)
  const cut = unfoldCloth(share, hat, moment)

  return {
    pieces: layPages('new', cut),
    art: {
      place: 'on-new-page',
      theme: newTheme,
      shapes: drawUnfolding(cut, hat, share),
    },
  }
}

// Where he takes the cloth.
function findHandsAtRest(
  story: TableclothStory,
  moment: PlacedSceneMoment,
): Point {
  const magician = placeMagician(story.cloth.start, story, moment)

  if (magician == null) {
    return moment.button
  }

  const kid = placeKid(magician.stance, magician)

  return findStickJoints(kid).rightArm.end
}

function findOpenHat(
  seconds: number,
  story: TableclothStory,
  moment: PlacedSceneMoment,
): Point {
  const magician = placeMagician(seconds, story, moment)

  if (magician == null) {
    return moment.button
  }

  return findHat(magician)
}

// The cloth gets folds where he takes hold of it.
function drawPinch(
  seconds: number,
  story: TableclothStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const strength = readShare(
    seconds,
    story.cloth.start - 0.14,
    story.cloth.start,
  )

  if (moment.isGettingDark == false || strength == 0) {
    return []
  }

  const hands = findHandsAtRest(story, moment)
  const { scale } = findTable(moment)
  const folds = PINCH.map(function drawFold({ x, y }) {
    const start = { x: hands.x + x * 0.12, y: hands.y + y * 0.12 }
    const bend = { x: hands.x + x * 0.5, y: hands.y + y * 0.62 }
    const size = scale * strength
    const end = { x: hands.x + x * size, y: hands.y + y * size }

    return `M${writePoint(start)}Q${writePoint(bend)} ${writePoint(end)}`
  })

  return [
    {
      path: folds.join(''),
      stroke: 'ink',
      strokeWidth: 1.5,
      opacity: round(0.3 * strength),
    },
  ]
}

const PINCH = [
  { x: 34, y: -30 },
  { x: 48, y: -14 },
  { x: 46, y: 6 },
  { x: 14, y: -40 },
  { x: 30, y: 24 },
]

// The stage

// He is only seen above the floor, so he seems to grow out of it.
function drawOnStage(
  magician: Magician | null,
  seconds: number,
  story: TableclothStory,
  { width, height }: PlacedSceneMoment,
): SceneShape[] {
  if (magician == null) {
    return []
  }

  const shapes = drawMagician(magician)
  const isStanding = readTrack(story.risen, seconds) >= 1

  if (isStanding) {
    return shapes
  }

  const { ground } = findTable({ width, height, button: magician.pelvis })
  const clip = { left: 0, top: 0, width, height: ground + 2 }

  return shapes.map(function hideBelowFloor(shape) {
    return { ...shape, clip }
  })
}

function drawShadows(
  seconds: number,
  story: TableclothStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const { x, towerX, ground, scale } = findTable(moment)
  const magicianThere = keepBetween(readTrack(story.risen, seconds), 0, 1)
  const towerThere = keepBetween(readTrack(story.cupGrown, seconds), 0, 1)
  const shadows = [
    { x, wide: 17 * magicianThere },
    { x: towerX, wide: 16 * towerThere },
  ]

  return shadows
    .filter(function isSeen({ wide }) {
      return wide > 0
    })
    .map(function drawShadow(shadow) {
      const middle = { x: shadow.x, y: ground + scale }

      return {
        path: drawOval(middle, shadow.wide * scale, 2 * scale),
        fill: '#71717a',
        opacity: 0.3,
      }
    })
}

// All that is left of the page: a small cloth over his hand.
function drawClothInHand(
  magician: Magician | null,
  seconds: number,
  { clothInHand, clothSwing }: TableclothStory,
): SceneShape[] {
  const grown = readTrack(clothInHand, seconds)

  if (magician == null || grown < 0.03) {
    return []
  }

  const kid = placeKid(magician.stance, magician)
  const hand = findStickJoints(kid).leftArm.end
  const size = magician.scale * grown
  const swing = readTrack(clothSwing, seconds)
  const transform = `translate(${writePoint(hand)}) rotate(${round(swing)}) scale(${round(size)})`
  const strokeWidth = 1.5 / size

  return [
    {
      path: SMALL_CLOTH,
      fill: 'page',
      stroke: 'ink',
      strokeWidth,
      transform,
    },
    {
      path: SMALL_CLOTH_FOLDS,
      stroke: 'ink',
      strokeWidth: strokeWidth * 0.7,
      opacity: 0.5,
      transform,
    },
  ]
}

const SMALL_CLOTH =
  'M-2 -1.4C-5 4 -8 12 -9.4 20.6Q-6 19 -3.6 21.4Q0 19.4 2.8 21.6Q5.4 19.4 8.6 20.8C7.6 12 5 4 2 -1.4Q0 -2.6 -2 -1.4Z'
const SMALL_CLOTH_FOLDS = 'M-1 1.6C-2.4 7 -3.4 12 -3.8 17M1 1.6C2 7 2.8 12 3 17'

// The hat before he comes and after he has gone. While he waits, the button
// wears it, and it greets with it.
function drawHatAlone(
  magician: Magician | null,
  seconds: number,
  story: TableclothStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const isAtHome = seconds >= story.hatHome.end

  if (magician != null || isAtHome) {
    return []
  }

  if (seconds > story.hatOut.start) {
    const hat = placeFlyingHat(seconds, story, moment)
    const left =
      1 - readShare(seconds, story.hatHome.end - 0.05, story.hatHome.end)

    return drawTopHat({ ...hat, scale: hat.scale * left })
  }

  const { promise, button } = moment
  const putOn = readShare(seconds, 0, story.hatOut.start)
  const share = Math.max(keepBetween(promise.spring, 0, 1.2), putOn)

  if (share <= 0.05) {
    return []
  }

  const greeting = Math.max(Math.sin(promise.clockSeconds * 5), 0)
  const place = findHatOnButton(button)

  return drawTopHat({
    x: place.x,
    y: place.y - greeting * 4 * promise.calm,
    scale: HAT_ON_BUTTON_SCALE * share,
    angle: -10 * greeting * promise.calm,
  })
}
