import { findPushDirection, pickEclipseStory } from './astronaut-story'
import { drawOval, mix, readTrack, round, writePoint } from './scene-motion'
import { type Point, placeOnCircle } from './spread-outlines'
import type { SceneScreen, SceneShape } from './theme-scene/theme-scene'

export interface Shadow {
  middle: Point
  radius: number
}

interface ShadowMoment {
  screen: SceneScreen
  isGettingDark: boolean
  seconds: number
  // Where the button is right now.
  sun: Point
}

const MOON_COLOR = '#c9ccd8'
const CRATER_COLOR = '#a5a9ba'
const MOON_LINE = '#6f7488'
const LIGHT_COLOR = '#ffc53d'
const GLOW_COLOR = '#ffe08a'
const LINE_COLOR = '#e8743b'

// The shadow

// A huge round shadow moves the same way as the moon. Its edge crosses the button
// at the same moment as the moon.
export function placeShadow(moment: ShadowMoment): Shadow {
  const { screen, isGettingDark, seconds } = moment
  const { width, height } = screen
  const story = pickEclipseStory(isGettingDark)
  const direction = findPushDirection(story)
  const radius = Math.hypot(width, height) * SHADOW_SHARE

  const halfPage =
    (Math.abs(direction.x) * width + Math.abs(direction.y) * height) / 2
  const outside = radius * HALF_SHADOW + halfPage
  const crossing = findCrossing(moment, direction, radius)
  const arrived = readTrack(story.shadowArrives, seconds)
  const left = readTrack(story.shadowLeaves, seconds)

  let distance = mix(mix(-outside, crossing, arrived), 0, left)

  if (isGettingDark == false) {
    distance = mix(mix(0, crossing, arrived), outside, left)
  }

  return {
    middle: {
      x: width / 2 + direction.x * distance,
      y: height / 2 + direction.y * distance,
    },
    radius,
  }
}

const SHADOW_SHARE = 0.62

// Around every shadow is a wider one that is only half as dark.
export const HALF_SHADOW = 1.1

// How far the shadow has moved when its edge is at the button. While it comes, the
// button is in front of it. While it leaves, the button is behind it.
function findCrossing(
  { screen, sun, isGettingDark }: ShadowMoment,
  direction: Point,
  radius: number,
): number {
  const across = sun.x - screen.width / 2
  const down = sun.y - screen.height / 2
  const along = across * direction.x + down * direction.y
  const aside = across * direction.y - down * direction.x
  const reach = Math.sqrt(radius ** 2 - aside ** 2)

  if (isGettingDark) {
    return along - reach
  }

  return along + reach
}

export function listShadowEdge({ middle, radius }: Shadow): Point[] {
  return [...Array(SHADOW_STEPS).keys()].map(function placeStep(step) {
    return placeOnCircle({ ...middle, radius }, step / SHADOW_STEPS)
  })
}

const SHADOW_STEPS = 180

export function drawHalfShadow({ middle, radius }: Shadow): SceneShape[] {
  return [1.035, HALF_SHADOW].map(function drawRing(share) {
    return {
      path: drawOval(middle, radius * share, radius * share),
      fill: '#000000',
      opacity: 0.12,
    } as const
  })
}

// The moon

export function drawMoon({
  middle,
  size,
  opacity,
}: {
  middle: Point
  size: number
  opacity: number
}): SceneShape[] {
  if (size < 0.03 || opacity < 0.01) {
    return []
  }

  const transform = `translate(${writePoint(middle)}) scale(${round(size)})`

  const shapes: SceneShape[] = [
    {
      path: drawOval({ x: 0, y: 0 }, 23, 23),
      fill: MOON_COLOR,
      stroke: MOON_LINE,
      strokeWidth: 1.5,
    },
    {
      path: 'M-15 17.4A23 23 0 0 0 23 0A26 26 0 0 1 -15 17.4Z',
      fill: CRATER_COLOR,
    },
    { path: drawOval({ x: -7, y: -8 }, 5.4, 5), fill: CRATER_COLOR },
    { path: drawOval({ x: 8, y: -11 }, 2.6, 2.4), fill: CRATER_COLOR },
    { path: drawOval({ x: -11, y: 7 }, 3, 2.8), fill: CRATER_COLOR },
    { path: drawOval({ x: 5, y: 4 }, 3.8, 3.5), fill: CRATER_COLOR },
  ]

  return shapes.map(function placeShape(shape) {
    return { ...shape, transform, opacity }
  })
}

// The light that is seen around the moon while it stands in front of the sun.
export function drawCorona({
  middle,
  size,
  strength,
  seconds,
}: {
  middle: Point
  size: number
  strength: number
  seconds: number
}): SceneShape[] {
  if (strength < 0.03) {
    return []
  }

  const rays = [...Array(RAYS).keys()].map(function drawRay(ray) {
    const isLong = ray % 2 == 0
    const flicker = Math.sin(seconds * 11 + ray * 2.4) * 2.5
    const length = (5 + 8 * Number(isLong) + flicker) * strength
    const start = placeOnCircle({ x: 0, y: 0, radius: 28 }, ray / RAYS)
    const end = placeOnCircle({ x: 0, y: 0, radius: 28 + length }, ray / RAYS)

    return `M${writePoint(start)}L${writePoint(end)}`
  })
  const opacity = Math.min(strength, 1)
  const transform = `translate(${writePoint(middle)}) scale(${round(size)})`
  const glow = 23 + 13 * strength
  const ring = 21 + 5 * strength

  return [
    {
      path: drawOval({ x: 0, y: 0 }, glow, glow),
      transform,
      fill: GLOW_COLOR,
      opacity: opacity * 0.32,
    },
    {
      path: drawOval({ x: 0, y: 0 }, ring, ring),
      transform,
      fill: LIGHT_COLOR,
      opacity,
    },
    {
      path: rays.join(''),
      transform,
      stroke: LIGHT_COLOR,
      strokeWidth: 2.4,
      opacity,
    },
  ]
}

const RAYS = 16

// The safety line

// A loose line lies in soft waves. The longer the way, the flatter they are, and
// at its full length the line is straight.
export function layLine(
  from: Point,
  to: Point,
  { length, seconds }: { length: number; seconds: number },
): Point[] {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const spare = Math.sqrt(Math.max(length ** 2 - distance ** 2, 0))
  const waveHeight = Math.min(distance * 0.14, spare * 0.2)
  const aside = {
    x: (to.y - from.y) / Math.max(distance, 1),
    y: (from.x - to.x) / Math.max(distance, 1),
  }

  return [...Array(LINE_PARTS + 1).keys()].map(function placePart(part) {
    const share = part / LINE_PARTS
    const ends = Math.sin(share * Math.PI)
    const wave = Math.sin(share * Math.PI * 2.6 + seconds * 3.4)
    const height = wave * ends * waveHeight

    return {
      x: mix(from.x, to.x, share) + aside.x * height,
      y: mix(from.y, to.y, share) + aside.y * height,
    }
  })
}

const LINE_PARTS = 24

export function drawSafetyLine(points: Point[], size: number): SceneShape[] {
  const path = `M${points.map(writePoint).join('L')}`

  return [
    { path, stroke: 'page', strokeWidth: 4.4 * size },
    { path, stroke: LINE_COLOR, strokeWidth: 1.8 * size },
  ]
}
