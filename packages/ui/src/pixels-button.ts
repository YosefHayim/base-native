import { findPageEdge, measureWay } from './pixels-wave'
import { drawRoundButton } from './scene-button'
import { mixPoints, readShare, slowDown, smoothen } from './scene-motion'
import { type Box, drawBox, type Point } from './spread-outlines'
import { pickThemes } from './story-button'
import type { PlacedSceneMoment, SceneArt, SceneShape } from './theme-scene'

interface SignPixels {
  staying: Point[]
  loose: Point[]
}

const PIXEL = 3

// A # stays in the button, an o leaves it and comes back as a part of the other.
const SUN = [
  '...oo...',
  '.#....#.',
  '...##...',
  'o.####.o',
  'o.####.o',
  '...##...',
  '.#....#.',
  '...oo...',
]

const MOON = [
  '..##....',
  '.#o.....',
  '##......',
  '##......',
  '##o.....',
  '.##o..oo',
  '.######o',
  '..o##o..',
]

// How many pixels each row of the round face is wide.
const FACE_ROWS = [6, 8, 10, 12, 12, 12, 12, 12, 12, 10, 8, 6]

const PIXELS_SHOW_AT = 0.3
const SIGN_CHANGES_AT = 0.42
const LEAVING_SECONDS = 0.05
const AWAY_SECONDS = 1.02
const WAIT_FOR_NEXT = 0.035
const BUTTON_IS_WHOLE_AT = 1.42
const HOPS = 4
const HOP_HEIGHT = 34
const GROWN_PIXEL = 4

// Where the loose pixels turn around, in shares of the screen.
const TURNING_PLACES: Point[] = [
  { x: 0.7, y: 0.09 },
  { x: 0.42, y: 0.16 },
  { x: 0.2, y: 0.34 },
  { x: 0.55, y: 0.4 },
  { x: 0.32, y: 0.62 },
  { x: 0.66, y: 0.7 },
  { x: 0.82, y: 0.46 },
  { x: 0.92, y: 0.8 },
]

export function drawPixelButton(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { isGettingDark, promise } = moment
  const { oldTheme, newTheme } = pickThemes(moment)

  // Pointing at the button already shows what it's made of.
  if (seconds <= 0 && promise.calm < PIXELS_SHOW_AT) {
    return [drawWholeButton(oldTheme, moment)]
  }

  if (seconds >= BUTTON_IS_WHOLE_AT) {
    return [drawWholeButton(newTheme, moment)]
  }

  const { oldSign, newSign } = readSigns(isGettingDark)
  let button = drawFaceAndSign(oldSign, oldTheme, moment)

  if (seconds > SIGN_CHANGES_AT) {
    button = drawFaceAndSign(newSign, newTheme, moment)
  }

  return [button, ...drawLoosePixels(seconds, moment)]
}

function drawWholeButton(
  theme: SceneArt['theme'],
  { button, isMirrored }: PlacedSceneMoment,
): SceneArt {
  const turned = Number(theme == 'dark')
  const shapes = drawRoundButton({ place: button, turned, isMirrored })

  return { place: 'over-both', theme, shapes }
}

function drawFaceAndSign(
  sign: SignPixels,
  theme: SceneArt['theme'],
  moment: PlacedSceneMoment,
): SceneArt {
  const signPixels = sign.staying.map(function placePixel(pixel) {
    return drawPixel(placeInButton(pixel, moment), PIXEL)
  })

  return {
    place: 'over-both',
    theme,
    shapes: [
      { path: drawFace(moment.button), fill: 'fill' },
      { path: signPixels.join(''), fill: 'ink' },
    ],
  }
}

// Each one has the color of the words on the page it's above.
function drawLoosePixels(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { button } = moment
  const { oldTheme, newTheme } = pickThemes(moment)
  const loosePixels = findLoosePixels(seconds, moment)
  const pageEdge = findPageEdge(seconds, moment)

  const pixelsOnOldPage = loosePixels.filter(function isAheadOfWave({ place }) {
    return measureWay(place, button) > pageEdge
  })
  const pixelsOnNewPage = loosePixels.filter(function isBehindWave({ place }) {
    return measureWay(place, button) <= pageEdge
  })

  return [
    {
      place: 'over-both',
      theme: oldTheme,
      name: 'loose-pixels',
      shapes: paintLoosePixels(pixelsOnOldPage),
    },
    {
      place: 'over-both',
      theme: newTheme,
      name: 'loose-pixels',
      shapes: paintLoosePixels(pixelsOnNewPage),
    },
  ]
}

// The rim in the color of the page is only seen above squares of the other one.
function paintLoosePixels(pixels: readonly LoosePixel[]): SceneShape[] {
  if (pixels.length == 0) {
    return []
  }

  const flyingPixels = pixels.filter(function isOutOfButton({ size }) {
    return size > PIXEL
  })
  const rims = flyingPixels.map(function drawRim({ place, size }) {
    return drawPixel(place, size + 2 * PIXEL)
  })
  const cores = pixels.map(function drawCore({ place, size }) {
    return drawPixel(place, size)
  })

  return [
    { path: rims.join(''), fill: 'page', opacity: RIM_STRENGTH },
    { path: cores.join(''), fill: 'ink' },
  ]
}

const RIM_STRENGTH = 0.9

interface LoosePixel {
  place: Point
  size: number
}

// Eight pixels of the old sign hop ahead of the wave, turn around, and land in
// the new sign.
export function findLoosePixels(
  seconds: number,
  moment: PlacedSceneMoment,
): LoosePixel[] {
  const { width, height } = moment
  const { oldSign, newSign } = readSigns(moment.isGettingDark)

  return TURNING_PLACES.map(function followPixel(turningShare, order) {
    const leavesAt = LEAVING_SECONDS + order * WAIT_FOR_NEXT
    const away = readShare(seconds, leavesAt, leavesAt + AWAY_SECONDS)
    const home = peekOut(oldSign.loose[order] ?? MIDDLE_PIXEL, moment)
    const newHome = placeInButton(newSign.loose[order] ?? MIDDLE_PIXEL, moment)

    const turningPlace = {
      x: width * turningShare.x,
      y: height * turningShare.y,
    }
    const hop = Math.abs(Math.sin(away * HOPS * Math.PI)) * HOP_HEIGHT
    const grown = Math.sin(away * Math.PI)
    const size = PIXEL * Math.round(1 + (GROWN_PIXEL - 1) * smoothen(grown))
    let place = mixPoints(home, turningPlace, slowDown(away * 2))

    if (away > 0.5) {
      place = mixPoints(turningPlace, newHome, smoothen(away * 2 - 1))
    }

    return { place: { x: place.x, y: place.y - hop }, size }
  })
}

// While somebody points at the button, its loose pixels are already a step away.
function peekOut(pixel: Point, moment: PlacedSceneMoment): Point {
  const { button, promise } = moment
  const place = placeInButton(pixel, moment)
  const awayX = Math.sign(Math.round((place.x - button.x) / PEEK_FROM))
  const awayY = Math.sign(Math.round((place.y - button.y) / PEEK_FROM))
  const step = Math.round(PIXEL * promise.calm)

  return { x: place.x + awayX * step, y: place.y + awayY * step }
}

// Closer to the middle of the button a pixel stays in its row or column.
const PEEK_FROM = 6

function readSigns(isGettingDark: boolean) {
  const sun = readSign(SUN)
  const moon = readSign(MOON)

  if (isGettingDark) {
    return { oldSign: sun, newSign: moon }
  }

  return { oldSign: moon, newSign: sun }
}

function readSign(rows: readonly string[]): SignPixels {
  return { staying: findPixels(rows, '#'), loose: findPixels(rows, 'o') }
}

function findPixels(rows: readonly string[], kind: '#' | 'o'): Point[] {
  return rows.flatMap(function readRow(row, y) {
    return [...row].flatMap(function readPixel(letter, x) {
      if (letter != kind) {
        return []
      }

      return [{ x, y }]
    })
  })
}

// The middle of a pixel of the sign on the screen. The moon isn't mirrored.
function placeInButton(
  { x, y }: Point,
  { button, isMirrored }: PlacedSceneMoment,
): Point {
  const fromMiddleX = (x - SIGN_SIZE / 2 + 0.5) * PIXEL
  const fromMiddleY = (y - SIGN_SIZE / 2 + 0.5) * PIXEL

  if (isMirrored) {
    return { x: button.x - fromMiddleX, y: button.y + fromMiddleY }
  }

  return { x: button.x + fromMiddleX, y: button.y + fromMiddleY }
}

function drawFace({ x, y }: Point): string {
  return FACE_ROWS.map(function drawRow(pixelCount, row) {
    const rowWidth = pixelCount * PIXEL
    const top = y + (row - FACE_ROWS.length / 2) * PIXEL
    const box: Box = {
      left: x - rowWidth / 2,
      top,
      width: rowWidth,
      height: PIXEL,
    }

    return drawBox(box)
  }).join('')
}

function drawPixel({ x, y }: Point, size: number): string {
  return drawBox({
    left: Math.round(x - size / 2),
    top: Math.round(y - size / 2),
    width: size,
    height: size,
  })
}

const SIGN_SIZE = SUN.length
const MIDDLE_PIXEL: Point = { x: SIGN_SIZE / 2, y: SIGN_SIZE / 2 }
