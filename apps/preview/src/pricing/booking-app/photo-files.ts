import type { ImageSourcePropType } from 'react-native'

import bottles from './photos/bottles.webp'
import color from './photos/color.webp'
import cut from './photos/cut.webp'
import dryer from './photos/dryer.webp'
import mirror from './photos/mirror.webp'
import towels from './photos/towels.webp'
import type { PaintedPhoto } from './salon'

export const photoFiles: Record<PaintedPhoto, ImageSourcePropType> = {
  cut,
  color,
  dryer,
  bottles,
  towels,
  mirror,
}
