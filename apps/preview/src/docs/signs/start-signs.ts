import { circle } from 'touchmade/icon-shapes'

import { readKitShapes } from './kit-shapes'
import type { ListSign } from './list-sign'
import { draw, shimmer, slide } from './movements'

// The five pages before the components, by their addresses.
export const startSigns: Record<string, ListSign> = {
  '/': {
    moving: readKitShapes('home'),
    movement: draw,
  },
  '/getting-started': {
    moving: readKitShapes('book'),
    movement: draw,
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
  '/pricing': {
    moving: readKitShapes('coins'),
    movement: draw,
  },
}
