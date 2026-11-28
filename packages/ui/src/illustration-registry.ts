export type IllustrationSize = 'sm' | 'md' | 'lg'

export interface IllustrationDesign {
  canvas: number
  plate: number
  mark: number
  halo: number
  rings: number
  layers: number
  sparkles: number
  ground: boolean
}

export interface IllustrationLayout extends IllustrationDesign {
  frame: number
  frameRadius: number
  plateRadius: number
  markViewBox: string
}

export interface IllustrationSpot {
  x: number
  y: number
}

export function readIllustrationDesign(
  size: IllustrationSize,
): IllustrationLayout {
  switch (size) {
    case 'sm':
      return SMALL_DESIGN

    case 'md':
      return MEDIUM_DESIGN

    case 'lg':
      return LARGE_DESIGN

    default:
      throw new Error('illustration size is unknown')
  }
}

export function listIllustrationRings(
  design: IllustrationDesign,
): readonly number[] {
  return RING_INDICES.slice(0, design.rings)
}

export function listIllustrationLayers(
  design: IllustrationDesign,
): readonly number[] {
  return LAYER_INDICES.slice(0, design.layers)
}

export function listIllustrationSparks(
  design: IllustrationDesign,
): readonly IllustrationSpot[] {
  return SPARKLE_SPOTS.slice(0, design.sparkles)
}

const SMALL_DESIGN: IllustrationLayout = {
  canvas: 112,
  frame: 112,
  frameRadius: 0,
  plate: 56,
  plateRadius: 28,
  mark: 28,
  markViewBox: '0 0 48 48',
  halo: 42,
  rings: 1,
  layers: 0,
  sparkles: 2,
  ground: false,
}

const MEDIUM_DESIGN: IllustrationLayout = {
  canvas: 176,
  frame: 176,
  frameRadius: 0,
  plate: 88,
  plateRadius: 10,
  mark: 40,
  markViewBox: '0 0 48 48',
  halo: 70,
  rings: 2,
  layers: 1,
  sparkles: 3,
  ground: false,
}

const LARGE_DESIGN: IllustrationLayout = {
  canvas: 248,
  frame: 248,
  frameRadius: 0,
  plate: 124,
  plateRadius: 62,
  mark: 52,
  markViewBox: '0 0 48 48',
  halo: 102,
  rings: 3,
  layers: 2,
  sparkles: 5,
  ground: true,
}

const RING_INDICES = [0, 1, 2]
const LAYER_INDICES = [0, 1]

const SPARKLE_SPOTS: readonly IllustrationSpot[] = [
  { x: 0.16, y: 0.24 },
  { x: 0.84, y: 0.32 },
  { x: 0.2, y: 0.78 },
  { x: 0.8, y: 0.74 },
  { x: 0.5, y: 0.1 },
]
