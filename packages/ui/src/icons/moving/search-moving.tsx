import { DrawnIcon } from '../drawn-icon'
import { searchShapes } from '../single/search-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingSearchProps extends MovingIconLook {
  moveOn: unknown
}

// The glass looks around once: to the left, up, to the right and back.
export function MovingSearch({
  moveOn,
  size = 24,
  ...look
}: MovingSearchProps) {
  const progress = useIconMove(moveOn)
  const step = size / 24
  // Eight points on a circle, two steps of the grid from its middle.
  const pointsOnTheCircle = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]
  const sideways = progress.interpolate({
    inputRange: pointsOnTheCircle,
    outputRange: [
      0,
      -1.4 * step,
      -2 * step,
      -1.4 * step,
      0,
      1.4 * step,
      2 * step,
      1.4 * step,
      0,
    ],
  })
  const upAndDown = progress.interpolate({
    inputRange: pointsOnTheCircle,
    outputRange: [
      0,
      -0.6 * step,
      -2 * step,
      -3.4 * step,
      -4 * step,
      -3.4 * step,
      -2 * step,
      -0.6 * step,
      0,
    ],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          transform: [{ translateX: sideways }, { translateY: upAndDown }],
        }}
      >
        <DrawnIcon {...look} shapes={searchShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
