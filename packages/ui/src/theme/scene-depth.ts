import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

// z comes out of the screen, towards the eye.
export interface PointInSpace extends Point {
  z: number
}

export interface Eye extends Point {
  // From the eye to the screen.
  distance: number
}

const SMALL_SCREEN = { width: 360, height: 640 }

// Where a point in front of the screen, or behind it, is seen on the screen.
export function seePoint(eye: Eye, { x, y, z }: PointInSpace): Point {
  const scale = eye.distance / (eye.distance - z)

  return { x: eye.x + (x - eye.x) * scale, y: eye.y + (y - eye.y) * scale }
}

// The eye looks at the middle. It stands further back from a larger screen, so
// everything keeps its shape there.
export function placeEye(
  { width, height }: Pick<SceneScreen, 'width' | 'height'>,
  distanceFromSmallScreen: number,
): Eye {
  const timesLarger = Math.max(
    width / SMALL_SCREEN.width,
    height / SMALL_SCREEN.height,
  )

  return {
    x: Math.round(width / 2),
    y: Math.round(height / 2),
    distance: distanceFromSmallScreen * timesLarger,
  }
}

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}
