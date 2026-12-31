import { drawStickerEdge } from './figure-parts'
import { drawOval, round, toDegrees, writePoint } from './scene-motion'
import { findBoneLine } from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

export interface TeaTower {
  // The middle of its foot.
  foot: Point
  scale: number
  // How far it leans, in radians. Higher things lean further.
  lean: number
  // How far each thing is there, from the lowest to the highest.
  grown: [cup: number, smallCup: number, candle: number]
  // From 0 to 1.
  flame: number
  // Lets the flame flicker.
  seconds: number
}

interface PlacedThing {
  foot: Point
  angle: number
  size: number
}

const CUP_HEIGHT = 13.4
const SMALL_CUP_HEIGHT = 11.4
const CANDLE_HEIGHT = 17
const CUP_COLOR = '#f4a6b7'
const SMALL_CUP_COLOR = '#8fb8f0'
const CANDLE_COLOR = '#fef3c7'

// Two cups and a candle, one on top of the other. It sways, but it never falls.
export function drawTeaTower(tower: TeaTower): SceneShape[] {
  const { cup, smallCup, candle } = placeThings(tower)

  return [
    ...placeOnTower(CUP, cup),
    ...placeOnTower(SMALL_CUP, smallCup),
    ...placeOnTower(CANDLE, candle),
    ...drawFlame(candle, tower),
  ]
}

function placeThings({ foot, scale, lean, grown }: TeaTower) {
  const [cupGrown, smallCupGrown, candleGrown] = grown
  const cup = { foot, angle: lean, size: scale * cupGrown }
  const smallCup = {
    foot: findTop(cup, CUP_HEIGHT),
    angle: -lean * 0.6,
    size: scale * smallCupGrown,
  }
  const candle = {
    foot: findTop(smallCup, SMALL_CUP_HEIGHT),
    angle: lean * 1.7,
    size: scale * candleGrown,
  }

  return { cup, smallCup, candle }
}

export function findTowerTop(tower: TeaTower): Point {
  return findTop(placeThings(tower).candle, CANDLE_HEIGHT)
}

function findTop({ foot, angle, size }: PlacedThing, height: number): Point {
  return {
    x: foot.x + Math.sin(angle) * height * size,
    y: foot.y - Math.cos(angle) * height * size,
  }
}

function placeOnTower(
  shapes: SceneShape[],
  { foot, angle, size }: PlacedThing,
): SceneShape[] {
  if (size < 0.05) {
    return []
  }

  const transform = `translate(${writePoint(foot)}) rotate(${round(toDegrees(angle))}) scale(${round(size)})`
  const strokeWidth = findBoneLine(size) / size
  const outlined = shapes.map(function addLine(shape): SceneShape {
    return { stroke: 'ink', strokeWidth, ...shape, transform }
  })

  return [...drawStickerEdge(outlined, strokeWidth), ...outlined]
}

function drawFlame(
  candle: PlacedThing,
  { flame, seconds }: TeaTower,
): SceneShape[] {
  const size = candle.size * flame

  if (size < 0.05) {
    return []
  }

  const wick = findTop(candle, CANDLE_HEIGHT + 0.6)
  const flicker = 1 + 0.08 * Math.sin(seconds * 41) * Math.sin(seconds * 17)
  const bend = round(Math.sin(seconds * 23) * 5)
  const transform = `translate(${writePoint(wick)}) rotate(${bend}) scale(${round(size)} ${round(size * flicker)})`

  return [
    {
      path: drawOval({ x: 0, y: -5 }, 15, 15),
      fill: '#fbbf24',
      opacity: 0.16 * flame,
      transform,
    },
    {
      path: FLAME,
      fill: '#f59e0b',
      stroke: 'ink',
      strokeWidth: findBoneLine(size) / size,
      transform,
    },
    { path: FLAME_INSIDE, fill: '#fef3c7', transform },
  ]
}

// Every thing stands on 0 0.
const CUP: SceneShape[] = [
  { path: 'M10 -9.6C17 -11 17 -3.4 8.4 -4.4', strokeWidth: 2.2 },
  {
    path: 'M-10.4 -12.6H10.4C10.4 -5 7 -1.6 0 -1.6C-7 -1.6 -10.4 -5 -10.4 -12.6Z',
    fill: CUP_COLOR,
  },
  {
    path: 'M-13 -1.8H13C11 0.4 7 0.4 0 0.4C-7 0.4 -11 0.4 -13 -1.8Z',
    fill: 'page',
  },
  {
    path: 'M-6.8 -9.4C-6.4 -7 -5.4 -5.4 -4 -4.4',
    stroke: 'page',
    strokeWidth: 1.1,
  },
]
const SMALL_CUP: SceneShape[] = [
  { path: 'M-8 -8.4C-14 -9.6 -13.6 -3 -6.4 -4', strokeWidth: 2 },
  {
    path: 'M-8.4 -10.6H8.4C8.4 -4.4 5.6 -1.6 0 -1.6C-5.6 -1.6 -8.4 -4.4 -8.4 -10.6Z',
    fill: SMALL_CUP_COLOR,
  },
  {
    path: 'M-10.6 -1.8H10.6C9 0.2 6 0.2 0 0.2C-6 0.2 -9 0.2 -10.6 -1.8Z',
    fill: 'page',
  },
  { path: 'M5.4 -8C5 -6 4.4 -5 3.2 -4.2', stroke: 'page', strokeWidth: 1 },
]
const CANDLE: SceneShape[] = [
  { path: 'M0 -15V-17.2', strokeWidth: 1 },
  { path: 'M-2.6 -15H2.6V-1.6H-2.6Z', fill: CANDLE_COLOR },
  { path: 'M-2.6 -15C-2.6 -11 -0.6 -12.4 -0.6 -9.4', strokeWidth: 0.8 },
  { path: 'M-6.4 -2.6H6.4L4.6 0.2H-4.6Z', fill: '#fbbf24' },
]
const FLAME = 'M0 0C-4.6 -0.6 -4 -5.6 0 -10.6C4 -5.6 4.6 -0.6 0 0Z'
const FLAME_INSIDE = 'M0 -1C-2 -1.4 -1.8 -3.4 0 -5.8C1.8 -3.4 2 -1.4 0 -1Z'
