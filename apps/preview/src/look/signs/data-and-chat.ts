import { slide } from '../list/movements'
import type { ListSign } from '../list/signs'
import { readKitShapes } from './kit-shapes'

// List 3: data, chat and motion.
export const dataAndChatSigns: Record<string, ListSign> = {
  tag: {
    moving: readKitShapes('tag'),
    movement: slide({ y: 2 }),
  },
}
