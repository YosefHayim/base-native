import {
  type IconName,
  readIconDefinition,
} from 'touchmade/parts/icon-registry'
import type { IconShape } from 'touchmade/parts/icon-shapes'

// Some components already have their drawing in the kit. It is never drawn twice.
export function readKitShapes(name: IconName): readonly IconShape[] {
  const { shapes } = readIconDefinition(name)

  return shapes
}
