import { drawStickerEdge } from './figure-parts'
import { SCARF_COLOR } from './ninja-figure'
import {
  drawOval,
  readShare,
  round,
  slowDown,
  smoothen,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

export interface PropPlace extends Point {
  scale: number
  // In degrees.
  angle: number
}

const LINE = 1.5
const NIGHT_COLOR = '#35327a'
const SMOKE_COLOR = '#e4e4e7'
const SMOKE_SHADE = '#c4c4cb'

// All things a ninja leaves behind are drawn around 0 0, at scale 1.
function placeProp(shapes: SceneShape[], place: PropPlace): SceneShape[] {
  const { scale, angle } = place
  const transform = `translate(${writePoint(place)}) rotate(${round(angle)}) scale(${round(scale)})`

  const outlined = shapes.map(function addLine(shape): SceneShape {
    if (shape.fill == null) {
      return { strokeWidth: LINE / scale, ...shape, transform }
    }

    return { stroke: 'ink', strokeWidth: LINE / scale, ...shape, transform }
  })

  return [...drawStickerEdge(outlined, LINE / scale), ...outlined]
}

export function drawThrowingStar(place: PropPlace): SceneShape[] {
  return placeProp(
    [
      { path: STAR, fill: '#52525b' },
      { path: STAR_LIGHT, stroke: '#d4d4d8', strokeWidth: 0.5 },
      { path: drawOval({ x: 0, y: 0 }, 1.5, 1.5), fill: 'page' },
    ],
    place,
  )
}

export function drawLog(place: PropPlace): SceneShape[] {
  return placeProp(
    [
      { path: LOG_BODY, fill: '#a4703f' },
      { path: LOG_BARK, stroke: '#6f4826', strokeWidth: 0.9 },
      { path: LOG_TOP, fill: '#efd3a3' },
      { path: LOG_RINGS, stroke: '#a4703f', strokeWidth: 0.8 },
      { path: LOG_TWIG, fill: '#a4703f' },
      { path: LOG_LEAF, fill: '#5fae6e' },
      { path: LOG_SCARF, fill: SCARF_COLOR },
    ],
    place,
  )
}

export function drawLostSandal(place: PropPlace): SceneShape[] {
  return placeProp(
    [
      { path: SANDAL, fill: '#e0b15a' },
      { path: SANDAL_STRAW, stroke: '#b98a35', strokeWidth: 0.7 },
      { path: SANDAL_STRAPS, stroke: SCARF_COLOR, strokeWidth: 1.8 },
    ],
    place,
  )
}

// The whole night, tied up in a cloth.
export function drawBundle(place: PropPlace): SceneShape[] {
  return placeProp(
    [
      { path: BUNDLE_EARS, fill: NIGHT_COLOR },
      { path: BUNDLE, fill: NIGHT_COLOR },
      { path: BUNDLE_FOLDS, stroke: '#8f8dd6', strokeWidth: 0.7 },
      { path: BUNDLE_STARS, fill: '#fafafa', stroke: 'none' },
    ],
    place,
  )
}

interface PuffShare {
  x: number
  y: number
  size: number
}

// A small cloud that jumps up and gets thinner from the inside.
export function drawPuff(
  middle: Point,
  size: number,
  share: number,
): SceneShape[] {
  if (share <= 0 || share >= 1) {
    return []
  }

  const spread = slowDown(share)
  const opacity = 1 - smoothen(readShare(share, 0.55, 1))

  const balls = PUFF_BALLS.map(function placeBall(ball, order): PuffShare {
    const shrinksAt = 0.3 + order * 0.05
    const left = 1 - 0.3 * smoothen(readShare(share, shrinksAt, 1))
    const away = size * (0.1 + spread * 0.76)

    return {
      x: middle.x + ball.x * away,
      y: middle.y + ball.y * away - size * share * 0.55,
      size: ball.size * size * Math.min(spread * 2.4, 1) * left,
    }
  })

  return drawSmokeBalls(balls, opacity)
}

// All lines lie below all balls, so only the outside of the cloud has a line. In
// thin smoke they would shine through, so they are gone first.
function drawSmokeBalls(balls: PuffShare[], opacity: number): SceneShape[] {
  const visibleBalls = balls.filter(function isVisible({ size }) {
    return size > 0.4
  })
  const outside = visibleBalls
    .map(function drawBall(ball) {
      return drawOval(ball, ball.size, ball.size)
    })
    .join('')
  const inside = visibleBalls
    .map(function drawLight(ball) {
      const light = {
        x: ball.x - ball.size * 0.12,
        y: ball.y - ball.size * 0.14,
      }

      return drawOval(light, ball.size * 0.8, ball.size * 0.8)
    })
    .join('')

  return [
    {
      path: outside,
      stroke: 'ink',
      strokeWidth: LINE * 2.4,
      opacity: opacity ** 6,
    },
    { path: outside, fill: SMOKE_SHADE, opacity },
    { path: inside, fill: SMOKE_COLOR, opacity },
  ]
}

export interface Cloud extends Point {
  radius: number
}

// The smoke around the hole in the page. Where two clouds have met, there's none.
export function drawSmokeRim(clouds: Cloud[], opacity: number): SceneShape[] {
  const balls = clouds.flatMap(function drawRim(cloud, cloudOrder) {
    return [...Array(RIM_BALLS).keys()].map(function placeBall(order) {
      const angle = (order / RIM_BALLS) * Math.PI * 2 + cloudOrder
      const uneven = Math.sin(order * 2.4 + cloudOrder * 2)
      const distance = cloud.radius * (1 + 0.06 * uneven)

      return {
        x: cloud.x + Math.cos(angle) * distance,
        y: cloud.y + Math.sin(angle) * distance,
        size: cloud.radius * (0.2 + 0.07 * uneven),
        cloud,
      }
    })
  })

  const seenBalls = balls.filter(function isOutsideOtherClouds(ball) {
    return clouds.every(function isOutside(other) {
      const distance = Math.hypot(ball.x - other.x, ball.y - other.y)

      return other == ball.cloud || distance > other.radius - ball.size * 0.6
    })
  })

  return drawSmokeBalls(seenBalls, opacity)
}

const RIM_BALLS = 23

const PUFF_BALLS: readonly PuffShare[] = [
  { x: 0, y: 0, size: 0.62 },
  { x: -0.7, y: 0.18, size: 0.46 },
  { x: 0.72, y: 0.14, size: 0.48 },
  { x: -0.38, y: -0.5, size: 0.44 },
  { x: 0.4, y: -0.54, size: 0.42 },
  { x: -0.3, y: 0.52, size: 0.4 },
  { x: 0.34, y: 0.5, size: 0.42 },
]

const STAR = 'M0 -9L2.3 -2.3L9 0L2.3 2.3L0 9L-2.3 2.3L-9 0L-2.3 -2.3Z'
const STAR_LIGHT = 'M0 -7L-1.7 -1.7L-7 0'

const LOG_BODY = 'M-8 -13V12Q-8 16 0 16Q8 16 8 12V-13Z'
const LOG_TOP = 'M-8 -13Q-8 -17 0 -17Q8 -17 8 -13Q8 -9 0 -9Q-8 -9 -8 -13Z'
const LOG_RINGS =
  'M-4.4 -13Q-4 -15 0 -15Q4 -15 4.4 -13Q4 -11 0 -11Q-2 -11 -3 -12'
const LOG_BARK = 'M-4.6 1V6M-1 6V12.6M3 0V3M4.6 8V12M-5 9.4V11.4'
const LOG_TWIG = 'M7.6 4.6L13 0.6L14.4 2.2L8 8Z'
const LOG_LEAF = 'M13.6 1Q14 -4.6 19 -5Q19.6 0 13.6 1Z'
const LOG_SCARF =
  'M-8.6 -7.4Q0 -3 8.6 -7.4V-3.4Q0 1 -8.6 -3.4ZM-8 -6L-15 -9L-13.4 -5L-16.6 -2L-8 -3.6Z'

const SANDAL =
  'M-5 -10Q-5.6 -15 0 -15Q5.6 -15 5 -10L4 9Q3.6 13 0 13Q-3.6 13 -4 9Z'
const SANDAL_STRAW = 'M-3.6 -8H3.6M-3.4 -4H3.4M-3 0H3M-3 4H3M-2.6 8H2.6'
const SANDAL_STRAPS = 'M-4.4 -1Q-3 -7 0 -10.6Q3 -7 4.4 -1'

const BUNDLE =
  'M0 -6C8 -7 11.6 -1 11 4.4C10.4 10 5 11.4 0 11.4C-5 11.4 -10.4 10 -11 4.4C-11.6 -1 -8 -7 0 -6Z'
const BUNDLE_EARS =
  'M-0.6 -6C-3 -9 -9 -14 -11 -10.6C-12 -8 -5 -5.4 -0.6 -5ZM0.6 -6C3 -9 9 -14 11 -10.6C12 -8 5 -5.4 0.6 -5Z'
const BUNDLE_FOLDS = 'M-0.6 -5Q-4 -2 -6 1M0.6 -5Q4 -2 6 1M0 -5V-1.4'
const BUNDLE_STARS = [
  'M-5 5L-4.3 6.3L-3 7L-4.3 7.7L-5 9L-5.7 7.7L-7 7L-5.7 6.3Z',
  'M4.6 2.6L5.2 3.8L6.4 4.4L5.2 5L4.6 6.2L4 5L2.8 4.4L4 3.8Z',
].join('')
