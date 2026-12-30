import { DrawnIcon } from '../drawn-icon'
import { heartShapes } from '../single/heart-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingHeartProps extends MovingIconLook {
  isLiked: boolean
}

// The heart fills or empties, and beats once.
export function MovingHeart({ isLiked, size = 24, ...look }: MovingHeartProps) {
  const progress = useIconMove(isLiked)
  const beat = progress.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [1, 1.3, 0.92, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ scale: beat }] }}>
        <DrawnIcon
          {...look}
          isFilled={isLiked}
          shapes={heartShapes}
          width={size}
        />
      </IconLayer>
    </IconLayers>
  )
}
