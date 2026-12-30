import { DrawnIcon } from '../drawn-icon'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { downloadArrowShapes, downloadTrayShapes } from './split-shapes'
import { useIconMove } from './use-icon-move'

interface MovingDownloadProps extends MovingIconLook {
  moveOn: unknown
}

export function MovingDownload({
  moveOn,
  size = 24,
  ...look
}: MovingDownloadProps) {
  const progress = useIconMove(moveOn)
  // One step of the grid that icons are drawn on.
  const step = size / 24
  const arrowFall = progress.interpolate({
    inputRange: [0, 0.35, 0.65, 0.85, 1],
    outputRange: [0, -3 * step, 2 * step, -step, 0],
  })
  const trayGive = progress.interpolate({
    inputRange: [0, 0.55, 0.75, 1],
    outputRange: [0, 0, step, 0],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ translateY: arrowFall }] }}>
        <DrawnIcon {...look} shapes={downloadArrowShapes} width={size} />
      </IconLayer>
      <IconLayer motion={{ transform: [{ translateY: trayGive }] }}>
        <DrawnIcon {...look} shapes={downloadTrayShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
