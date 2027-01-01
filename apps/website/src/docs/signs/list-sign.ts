import type { IconShape } from 'touchmade/parts/icon-shapes'

import type { Movement } from './movements'

export interface ListSign {
  still?: readonly IconShape[]
  moving: readonly IconShape[]
  movement: Movement
  // The moving shapes stand in front, so no line shows through them.
  isInFront?: boolean
}
