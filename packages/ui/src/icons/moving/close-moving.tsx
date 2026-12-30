import { DrawnIcon } from '../drawn-icon'
import { closeShapes } from '../single/close-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingCloseProps extends MovingIconLook {
  moveOn: unknown
}

export function MovingClose({ moveOn, size = 24, ...look }: MovingCloseProps) {
  const progress = useIconMove(moveOn)
  // A cross looks the same after a quarter turn, so it starts as it ends.
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '0deg'],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ rotate: turn }] }}>
        <DrawnIcon {...look} shapes={closeShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
