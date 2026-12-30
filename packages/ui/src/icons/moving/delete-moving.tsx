import { DrawnIcon } from '../drawn-icon'
import { deleteShapes } from '../single/delete-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingDeleteProps extends MovingIconLook {
  moveOn: unknown
}

// The lid of the bin lifts.
export function MovingDelete({
  moveOn,
  size = 24,
  ...look
}: MovingDeleteProps) {
  const progress = useIconMove(moveOn)
  const lidShapes = deleteShapes.slice(0, 1)
  const canShapes = deleteShapes.slice(1)
  const step = size / 24
  const lift = progress.interpolate({
    inputRange: [0, 0.4, 0.8, 1],
    outputRange: [0, -3 * step, 0, 0],
  })
  const tilt = progress.interpolate({
    inputRange: [0, 0.4, 0.8, 1],
    outputRange: ['0deg', '-14deg', '0deg', '0deg'],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{ transform: [{ translateY: lift }, { rotate: tilt }] }}
      >
        <DrawnIcon {...look} shapes={lidShapes} width={size} />
      </IconLayer>
      <IconLayer>
        <DrawnIcon {...look} shapes={canShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
