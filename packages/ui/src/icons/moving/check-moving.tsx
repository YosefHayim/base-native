import { DrawnIcon } from '../drawn-icon'
import { checkShapes } from '../single/check-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingCheckProps extends MovingIconLook {
  moveOn: unknown
}

export function MovingCheck({ moveOn, size = 24, ...look }: MovingCheckProps) {
  const progress = useIconMove(moveOn)
  const pop = progress.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [1, 0.6, 1.2, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ scale: pop }] }}>
        <DrawnIcon {...look} shapes={checkShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
