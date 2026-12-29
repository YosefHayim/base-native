import { keepBetween } from '../device/keep-between'
import { readShare } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene'

// A square of the page that is on its way from one theme to the other.
export interface PixelBlock {
  left: number
  top: number
  size: number
  // 0 is sharp in the old theme, 0.5 turns over, 1 is sharp in the new theme.
  share: number
}

export const WAVE_STARTS = 0.14
export const BLOCK_SECONDS = 0.5
const TRAVEL_SECONDS = 0.74

// The front starts slowly at the button and gets faster.
const TRAVEL_CURVE = 1.12

// Neighbours don't start together, so the front isn't a clean circle.
const LATEST_START = 0.07

export const WAVE_ENDS =
  WAVE_STARTS + TRAVEL_SECONDS + LATEST_START + BLOCK_SECONDS

const PIXEL_STEPS = [1, 2, 4, 8]

// From the smallest to the largest. About as many squares fit on every screen.
export function listPixelSizes(width: number): number[] {
  const smallest = keepBetween(Math.round(width / 360), 3, 6)

  return PIXEL_STEPS.map(function growPixel(step) {
    return smallest * step
  })
}

// How far from the button the first squares start to get coarse.
export function findFront(seconds: number, screen: SceneScreen): number {
  const passed = readShare(seconds, WAVE_STARTS, WAVE_STARTS + TRAVEL_SECONDS)

  return findLongestWay(screen) * passed ** TRAVEL_CURVE
}

// The new page is seen up to here. The edge is always below squares that are in
// the middle of their way, so nobody sees it.
export function findPageEdge(seconds: number, screen: SceneScreen): number {
  const middle = seconds - BLOCK_SECONDS / 2 - LATEST_START / 2

  // The front has no speed after its end, but the edge has to leave the screen.
  if (middle >= WAVE_STARTS + TRAVEL_SECONDS) {
    return Number.POSITIVE_INFINITY
  }

  return findFront(middle, screen)
}

export function listMovingBlocks(
  seconds: number,
  screen: SceneScreen & { isMirrored: boolean },
): PixelBlock[] {
  const { width, height, button, isMirrored } = screen
  const size = Math.max(...listPixelSizes(width))
  const longestWay = findLongestWay(screen)
  const columns = [...Array(Math.ceil(width / size)).keys()]
  const rows = [...Array(Math.ceil(height / size)).keys()]

  const blocks = rows.flatMap(function fillRow(row) {
    return columns.map(function placeBlock(column): PixelBlock {
      const top = row * size
      let left = column * size

      // The pixels of a page are always counted from its left side.
      if (isMirrored) {
        left = width - left - size
      }

      const way = measureWay(button, {
        x: left + size / 2,
        y: top + size / 2,
      })
      const wayShare = Math.min(way / longestWay, 1)
      const starts =
        WAVE_STARTS +
        TRAVEL_SECONDS * wayShare ** (1 / TRAVEL_CURVE) +
        LATEST_START * scatter(column, row)

      const share = readShare(seconds, starts, starts + BLOCK_SECONDS)

      return { left, top, size, share }
    })
  })

  return blocks.filter(function isOnItsWay({ share }) {
    return share > 0 && share < 1
  })
}

// Looks like chance, but the same place always gets the same number from 0 to 1.
export function scatter(column: number, row: number): number {
  const mixed = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453

  return mixed - Math.floor(mixed)
}

function findLongestWay({ width, height, button }: SceneScreen): number {
  const farthestX = Math.max(button.x, width - button.x)
  const farthestY = Math.max(button.y, height - button.y)

  return Math.hypot(farthestX, farthestY)
}

export function measureWay(from: Point, to: Point): number {
  return Math.hypot(from.x - to.x, from.y - to.y)
}
