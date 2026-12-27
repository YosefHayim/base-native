import { growFrom } from '../list/movements'
import type { ListSign } from '../list/signs'
import { readKitShapes } from './kit-shapes'

// List 2: forms, feedback, play, icons and media.
export const formsAndPlaySigns: Record<string, ListSign> = {
  rating: {
    moving: readKitShapes('star'),
    movement: growFrom({ x: 12, y: 12 }),
  },
}
