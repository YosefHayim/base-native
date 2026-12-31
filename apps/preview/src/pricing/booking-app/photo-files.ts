import type { ImageSourcePropType } from 'react-native'

import color from './photos/color.webp'
import cut from './photos/cut.webp'
import dryer from './photos/dryer.webp'
import type { PaintedPhoto } from './salon'

export const photoFiles: Record<PaintedPhoto, ImageSourcePropType> = {
  cut,
  color,
  dryer,
}
