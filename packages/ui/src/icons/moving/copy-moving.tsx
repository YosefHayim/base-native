import { DrawnIcon } from '../drawn-icon'
import { copyShapes } from '../single/copy-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingCopyProps extends MovingIconLook {
  moveOn: unknown
}

// The two sheets part and come back together.
export function MovingCopy({ moveOn, size = 24, ...look }: MovingCopyProps) {
  const progress = useIconMove(moveOn)
  const frontSheet = copyShapes.slice(0, 1)
  const backSheet = copyShapes.slice(1)
  const step = size / 24
  const forward = progress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [0, 2 * step, 0],
  })
  const backward = progress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [0, -step, 0],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          transform: [{ translateX: forward }, { translateY: forward }],
        }}
      >
        <DrawnIcon {...look} shapes={frontSheet} width={size} />
      </IconLayer>
      <IconLayer
        motion={{
          transform: [{ translateX: backward }, { translateY: backward }],
        }}
      >
        <DrawnIcon {...look} shapes={backSheet} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
