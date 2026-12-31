import { DrawnIcon } from '../drawn-icon'
import { plusShapes } from '../single/plus-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingPlusProps extends MovingIconLook {
  moveOn: unknown
}

// The plus swells with a quarter turn, as one more is added.
export function MovingPlus({ moveOn, size = 24, ...look }: MovingPlusProps) {
  const progress = useIconMove(moveOn)
  // A plus looks the same after a quarter turn, so it starts as it ends.
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '0deg'],
  })
  const swell = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.2, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ rotate: turn }, { scale: swell }] }}>
        <DrawnIcon {...look} shapes={plusShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
