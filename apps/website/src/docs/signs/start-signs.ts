import { circle } from 'touchmade/parts/icon-shapes'

import { readKitShapes } from './kit-shapes'
import type { ListSign } from './list-sign'
import { draw, shimmer, slide, turn } from './movements'

// The pages before the components, by their addresses.
export const startSigns: Record<string, ListSign> = {
  '/': {
    moving: readKitShapes('home'),
    movement: draw,
  },
  '/why': {
    moving: readKitShapes('coffee'),
    movement: draw,
  },
  '/getting-started': {
    moving: readKitShapes('book'),
    movement: draw,
  },
  '/first-screen': {
    moving: readKitShapes('mobile'),
    movement: draw,
  },
  '/with-ai': {
    moving: readKitShapes('chat'),
    movement: draw,
  },
  '/your-code': {
    moving: readKitShapes('refresh'),
    movement: turn(180),
  },
  // Two colors, one over the other.
  '/design': {
    still: [circle(9, 9.25, 5.5)],
    moving: [circle(15, 14.75, 5.5)],
    movement: slide({ x: -3, y: -2.75 }),
    isInFront: true,
  },
  '/components': {
    moving: readKitShapes('grid'),
    movement: shimmer,
  },
  '/compare': {
    moving: readKitShapes('chart'),
    movement: draw,
  },
  '/pricing': {
    moving: readKitShapes('coins'),
    movement: draw,
  },
}
