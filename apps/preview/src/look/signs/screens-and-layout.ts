import { shimmer, slide } from '../list/movements'
import type { ListSign } from '../list/signs'
import { readKitShapes } from './kit-shapes'

// List 1: screens, actions, navigation, overlays and layout.
export const screensAndLayoutSigns: Record<string, ListSign> = {
  'check-email-screen': {
    moving: readKitShapes('mail'),
    movement: slide({ y: -2 }),
  },
  'whats-new-screen': {
    moving: readKitShapes('spark'),
    movement: shimmer,
  },
}
