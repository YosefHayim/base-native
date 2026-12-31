import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import { mix, readShare, round, settle, smoothen } from './scene-motion'
import { drawPolygon } from './spread-outlines'
import type {
  PagePiece,
  PlacedSceneMoment,
  SceneArt,
  ScenePicture,
  SceneShape,
} from './theme-scene/theme-scene'
import {
  type ClothHalf,
  findSeam,
  findZip,
  foldCloth,
  moveTowards,
  type Seam,
  type Zip,
} from './zip-cloth'
import {
  drawClosedTeeth,
  drawSlider,
  drawStitches,
  drawTeeth,
  readZipParts,
} from './zip-parts'

interface ButtonSizes {
  light: number
  lightSign: number
  dark: number
}

const SCENE_SECONDS = 1.6
const LINING = 'fill'

// The light page is a jacket. The button turns into the slider of its zip, runs
// down, and both halves fall open. Later the slider pulls them shut again.
export const zipScene = makePlayable({
  name: 'zip',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawZipScene,
  // Each half of the light page is a piece of its own.
  furtherCopies: { old: 1, new: 1 },
})

function drawZipScene(moment: PlacedSceneMoment): ScenePicture {
  const { action } = moment

  if (action.kind != 'pressed' || action.time == 0) {
    return drawRest(moment)
  }

  if (action.time == 1) {
    return drawEnd(moment)
  }

  return drawMovingZip(moment, action.time * SCENE_SECONDS)
}

// Pointing at the sun shows a little of the zip. Pointing at the moon lets the
// jacket look in from below.
function drawRest(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark, promise } = moment
  const hover = promise.calm
  const pieces: PagePiece[] = [{ page: 'old' }]

  if (isGettingDark == false) {
    return {
      pieces,
      art: [
        drawDarkButton(moment, 1, -14 * hover),
        drawOverBoth(drawWaitingCorners(moment, hover)),
      ],
    }
  }

  const drawings = drawLightButton(moment, readButtonSizes(0, moment))

  if (hover > 0.004) {
    const seam = findSeam(moment)
    const parts = readZipParts(0, seam, moment)

    drawings.push(
      ...drawClosedTeeth(seam, parts.teethFrom, parts),
      ...drawSlider(seam.through, seam, parts),
    )
  }

  return { pieces, art: [drawOverBoth(drawings)] }
}

function drawEnd(moment: PlacedSceneMoment): ScenePicture {
  const pieces: PagePiece[] = [{ page: 'new' }]

  if (moment.isGettingDark) {
    return { pieces, art: [drawDarkButton(moment, 1, 0)] }
  }

  const sizes = { light: 1, lightSign: 1, dark: 0 }

  return { pieces, art: [drawOverBoth(drawLightButton(moment, sizes))] }
}

function drawMovingZip(
  moment: PlacedSceneMoment,
  seconds: number,
): ScenePicture {
  const seam = findSeam(moment)
  const zip = findZip(seconds, seam, moment)
  const parts = readZipParts(seconds, seam, moment)
  const sizes = readButtonSizes(seconds, moment)

  const halves = [
    foldCloth('left', { ...moment, seam }, zip),
    foldCloth('right', { ...moment, seam }, zip),
  ]

  const drawings = [
    ...halves.flatMap(function drawHalf(half) {
      return drawLapel(half, seam, zip)
    }),
    ...drawTeeth(halves, { seam, zip, parts }),
    ...drawLightButton(moment, sizes),
    ...drawSlider(zip.slider, seam, parts),
  ]

  // They go down at once, so a promise doesn't disappear with the press.
  if (moment.isGettingDark == false) {
    const corners = drawWaitingCorners(moment, moment.promise.calm)

    drawings.push(...corners)
  }

  return {
    pieces: listPages(halves, zip, moment.isGettingDark),
    art: [drawDarkButton(moment, sizes.dark, 0), drawOverBoth(drawings)],
  }
}

function readButtonSizes(
  seconds: number,
  { isGettingDark, promise }: PlacedSceneMoment,
): ButtonSizes {
  if (isGettingDark) {
    return {
      light: 1 - smoothen(readShare(seconds, 0, 0.1)),
      lightSign: 1 - promise.calm,
      dark: settle({
        secondsSince: seconds - 0.34,
        calming: 9,
        swingsPerSecond: 1.7,
      }),
    }
  }

  return {
    light: settle({
      secondsSince: seconds - 1.12,
      calming: 9,
      swingsPerSecond: 1.7,
    }),
    lightSign: 1,
    dark: 1 - 0.16 * Math.sin(readShare(seconds, 0, 0.2) * Math.PI),
  }
}

// The cloth

// The dark page lies below, and each half of the light one is a piece above it.
function listPages(
  halves: readonly ClothHalf[],
  zip: Zip,
  isGettingDark: boolean,
): PagePiece[] {
  let lightPage: PagePiece['page'] = 'new'
  let darkPage: PagePiece['page'] = 'old'

  if (isGettingDark) {
    lightPage = 'old'
    darkPage = 'new'
  }

  if (zip.opened == 0) {
    return [{ page: lightPage }]
  }

  const lightPieces = halves
    .filter(function hasFlatCloth({ flat }) {
      return flat.length > 2
    })
    .map(function cutHalf({ flat, outward }): PagePiece {
      return {
        page: lightPage,
        cut: {
          kind: 'cut',
          outline: flat,
          phoneCut: {
            kind: 'line',
            through: zip.slider,
            arrow: { x: -outward.x, y: -outward.y },
          },
        },
      }
    })

  return [{ page: darkPage }, ...lightPieces]
}

// The lining of a half that is folded over, with a soft shadow on the page.
function drawLapel(half: ClothHalf, seam: Seam, zip: Zip): SceneShape[] {
  if (zip.opened == 0 || half.lapel.length < 3) {
    return []
  }

  const path = drawPolygon(half.lapel)
  const shadows = LAPEL_SHADOWS.map(function drawShadow(drop): SceneShape {
    return {
      path,
      transform: `translate(0 ${round(drop * seam.size)})`,
      fill: '#000000',
      opacity: 0.035,
    }
  })

  return [
    ...shadows,
    {
      path,
      fill: {
        from: zip.slider,
        to: moveTowards(zip.slider, half.outward, -46 * seam.size),
        stops: LIGHT_ON_LINING,
      },
    },
    ...drawStitches(half, seam, zip),
  ]
}

const LAPEL_SHADOWS = [2, 4, 6, 9]

const LIGHT_ON_LINING = [
  { offset: 0, color: 'rim' },
  { offset: 0.14, color: 'page' },
  { offset: 0.4, color: 'fill' },
  { offset: 1, color: 'fill' },
] as const

// While it's dark the jacket waits below.
function drawWaitingCorners(
  { width, height }: PlacedSceneMoment,
  hover: number,
): SceneShape[] {
  if (hover < 0.02) {
    return []
  }

  const reach = 34 * hover
  const wide = reach * 1.6

  const leftCorner = drawPolygon([
    { x: 0, y: height - reach },
    { x: wide, y: height },
    { x: 0, y: height },
  ])
  const rightCorner = drawPolygon([
    { x: width, y: height - reach },
    { x: width, y: height },
    { x: width - wide, y: height },
  ])

  return [{ path: leftCorner + rightCorner, fill: LINING }]
}

// The buttons

function drawOverBoth(shapes: SceneShape[]): SceneArt {
  return { place: 'over-both', theme: 'light', shapes }
}

function drawLightButton(
  { button, isMirrored }: PlacedSceneMoment,
  { light, lightSign }: ButtonSizes,
): SceneShape[] {
  if (light < 0.02) {
    return []
  }

  return drawRoundButton({
    place: button,
    isMirrored,
    turned: 0,
    wide: light,
    high: light,
    signScale: lightSign,
  })
}

// It belongs to the dark page, so the closed jacket hides it.
function drawDarkButton(
  { button, isMirrored, isGettingDark }: PlacedSceneMoment,
  size: number,
  rotation: number,
): SceneArt {
  let place: SceneArt['place'] = 'on-old-page'

  if (isGettingDark) {
    place = 'on-new-page'
  }

  if (size < 0.02) {
    return { place, theme: 'dark', shapes: [] }
  }

  return {
    place,
    theme: 'dark',
    shapes: drawRoundButton({
      place: button,
      isMirrored,
      turned: 1,
      wide: size,
      high: size,
      rotation,
      signScale: mix(0.6, 1, Math.min(size, 1)),
    }),
  }
}
