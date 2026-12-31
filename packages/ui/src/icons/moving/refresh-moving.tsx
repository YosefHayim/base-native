import { DrawnIcon } from '../drawn-icon'
import { refreshShapes } from '../single/refresh-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingRefreshProps extends MovingIconLook {
  moveOn: unknown
}

export function MovingRefresh({
  moveOn,
  size = 24,
  ...look
}: MovingRefreshProps) {
  const progress = useIconMove(moveOn)
  // Once around, the way the arrow points.
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-360deg', '0deg'],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ rotate: turn }] }}>
        <DrawnIcon {...look} shapes={refreshShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
