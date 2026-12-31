import { DrawnIcon } from '../drawn-icon'
import { bagShapes } from '../single/bag-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingBagProps extends MovingIconLook {
  // The bag hops once each time this changes, such as the number of things in it.
  moveOn: unknown
}

// It crouches, hops with its handle and lands. Bag and handle cross each other,
// so they stay one drawing: a see through color would show twice in two layers.
export function MovingBag({ moveOn, size = 24, ...look }: MovingBagProps) {
  const progress = useIconMove(moveOn)
  const hop = progress.interpolate({
    inputRange: [0, 0.2, 0.55, 0.85, 1],
    outputRange: [0, 0, (-3 * size) / 24, 0, 0],
  })
  const stretch = progress.interpolate({
    inputRange: [0, 0.2, 0.5, 0.85, 1],
    outputRange: [1, 0.88, 1.06, 0.94, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          transform: [{ translateY: hop }, { scaleY: stretch }],
          // It stands on its bottom edge.
          transformOrigin: ['50%', '83.3%', 0],
        }}
      >
        <DrawnIcon {...look} shapes={bagShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
