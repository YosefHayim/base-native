import { DrawnIcon } from '../drawn-icon'
import { starShapes } from '../single/star-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingStarProps extends MovingIconLook {
  isStarred: boolean
}

// The star fills or empties, and turns on to its next point.
export function MovingStar({ isStarred, size = 24, ...look }: MovingStarProps) {
  const progress = useIconMove(isStarred)
  // A star looks the same after a fifth of a turn, so it starts as it ends.
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-72deg', '0deg'],
  })
  const swell = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.2, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          transform: [{ rotate: turn }, { scale: swell }],
          // The middle of its points is a little below the middle of the icon.
          transformOrigin: ['50%', '53.1%', 0],
        }}
      >
        <DrawnIcon
          {...look}
          isFilled={isStarred}
          shapes={starShapes}
          width={size}
        />
      </IconLayer>
    </IconLayers>
  )
}
