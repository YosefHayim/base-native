import { DrawnIcon } from '../drawn-icon'
import { straightLines } from '../icon/shapes'
import { uploadShapes } from '../single/upload-glyph'
import { IconLayer, type MovingIconLook, SplitIconLayers } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingUploadProps extends MovingIconLook {
  moveOn: unknown
}

// The first two lines of the still icon are its arrow, the last is its tray.
const uploadLines = uploadShapes.flatMap(function readLines(shape) {
  return shape.lines
})
const arrowShapes = [straightLines(...uploadLines.slice(0, 2))]
const trayShapes = [straightLines(...uploadLines.slice(2))]

// The arrow presses on the tray and jumps up from it.
export function MovingUpload({
  moveOn,
  size = 24,
  ...look
}: MovingUploadProps) {
  const progress = useIconMove(moveOn)
  // One step of the grid that icons are drawn on.
  const step = size / 24
  const arrowJump = progress.interpolate({
    inputRange: [0, 0.3, 0.65, 0.85, 1],
    outputRange: [0, 2 * step, -3 * step, 0.5 * step, 0],
  })
  const trayGive = progress.interpolate({
    inputRange: [0, 0.3, 0.5, 1],
    outputRange: [0, step, 0, 0],
  })

  return (
    <SplitIconLayers
      progress={progress}
      size={size}
      stillIcon={<DrawnIcon {...look} shapes={uploadShapes} width={size} />}
    >
      <IconLayer motion={{ transform: [{ translateY: arrowJump }] }}>
        <DrawnIcon {...look} shapes={arrowShapes} width={size} />
      </IconLayer>
      <IconLayer motion={{ transform: [{ translateY: trayGive }] }}>
        <DrawnIcon {...look} shapes={trayShapes} width={size} />
      </IconLayer>
    </SplitIconLayers>
  )
}
