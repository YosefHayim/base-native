import {
  DUST_SECONDS,
  drawNeedles,
  findHoleRadius,
  HOLE_IS_CLOSED,
  listEdgeNeedles,
  listFlyingNeedles,
  listFurNeedles,
  type Needle,
  outlineHole,
} from './iron-dust'
import { makePlayable } from './playable-scene'
import { readTrack, type Track } from './scene-motion'
import { drawStoryButton } from './story-button'
import type {
  PagePiece,
  PlacedSceneMoment,
  SceneArt,
  ScenePicture,
  SceneShape,
} from './theme-scene/theme-scene'

// The button is a magnet. For the dark theme it pulls iron dust over the page
// from all sides, and for the light one it pushes all of it away again.
export const magnetScene = makePlayable({
  name: 'magnet',
  secondsToDark: DUST_SECONDS,
  secondsToLight: DUST_SECONDS,
  secondPress: 'turns-back',
  isSameFromBothSides: true,
  draw: drawMagnetScene,
})

function drawMagnetScene(moment: PlacedSceneMoment): ScenePicture {
  const { action, isGettingDark, promise } = moment

  if (action.kind != 'pressed') {
    return {
      pieces: [{ page: 'old' }],
      art: [
        ...drawFur(promise.clockSeconds, promise.calm * SHORT_FUR, moment),
        ...drawMagnet(0, moment),
      ],
    }
  }

  const seconds = action.time * DUST_SECONDS
  let dustSeconds = seconds

  if (isGettingDark == false) {
    dustSeconds = DUST_SECONDS - seconds
  }

  const furLength = readTrack(FUR_LENGTH, dustSeconds)

  return {
    pieces: listPages(dustSeconds, moment),
    art: [
      drawDust(listEdgeNeedles(dustSeconds, moment)),
      drawDust(listFlyingNeedles(dustSeconds, moment)),
      ...drawFur(dustSeconds, furLength, moment),
      ...drawMagnet(seconds, moment),
    ],
  }
}

const SHORT_FUR = 11

const FUR_LENGTH: Track = [
  [0, 0],
  [0.12, SHORT_FUR],
  [0.5, 18],
  [HOLE_IS_CLOSED - 0.1, 40, 'speed-up'],
  [HOLE_IS_CLOSED, 34],
  [DUST_SECONDS - 0.04, 0],
]

function listPages(
  dustSeconds: number,
  moment: PlacedSceneMoment,
): PagePiece[] {
  const radius = findHoleRadius(dustSeconds, moment)
  const isHoleOpen = findHoleRadius(0, moment) == radius
  let lightPage: PagePiece['page'] = 'new'
  let darkPage: PagePiece['page'] = 'old'

  if (moment.isGettingDark) {
    lightPage = 'old'
    darkPage = 'new'
  }

  if (radius == 0) {
    return [{ page: darkPage }]
  }

  if (isHoleOpen) {
    return [{ page: lightPage }]
  }

  return [
    { page: darkPage },
    {
      page: lightPage,
      cut: {
        kind: 'cut',
        outline: outlineHole(dustSeconds, moment),
        phoneCut: {
          kind: 'oval',
          middle: moment.button,
          radiusAlong: radius,
          radiusAcross: radius,
          turn: 0,
        },
      },
    },
  ]
}

// Thin and thick needles, and a few that catch the light. On the dark page the
// dark ones can't be seen any more, so the dust sinks into it.
function drawDust(needles: readonly Needle[]): SceneArt {
  const thinNeedles = needles.filter(function isThin({ order }) {
    return order % 3 != 0
  })
  const thickNeedles = needles.filter(function isThick({ order }) {
    return order % 3 == 0
  })
  const shinyNeedles = needles.filter(function isShiny({ order }) {
    return order % 11 == 0
  })

  const shapes: SceneShape[] = [
    { path: drawNeedles(thinNeedles), stroke: 'page', strokeWidth: 1.5 },
    { path: drawNeedles(thickNeedles), stroke: 'page', strokeWidth: 2.4 },
    { path: drawNeedles(shinyNeedles), stroke: STEEL, strokeWidth: 1 },
  ]

  return { place: 'over-both', theme: 'dark', shapes }
}

const STEEL = '#8a9099'

function drawFur(
  seconds: number,
  length: number,
  screen: PlacedSceneMoment,
): SceneArt[] {
  if (length < 0.5) {
    return []
  }

  const needles = listFurNeedles({ screen, seconds, length })
  const path = drawNeedles(needles)

  return [
    {
      place: 'over-both',
      theme: 'dark',
      shapes: [
        { path, stroke: STEEL, strokeWidth: 2.6, opacity: 0.55 },
        { path, stroke: 'page', strokeWidth: 1.7 },
      ],
    },
  ]
}

function drawMagnet(seconds: number, moment: PlacedSceneMoment): SceneArt[] {
  let changesAt = HOLE_IS_CLOSED - 0.12

  if (moment.isGettingDark == false) {
    changesAt = DUST_SECONDS - HOLE_IS_CLOSED + 0.04
  }

  return drawStoryButton(
    { seconds, changesAt, homeAt: changesAt, end: DUST_SECONDS },
    moment,
  )
}
