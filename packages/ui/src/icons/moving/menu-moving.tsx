import { useRightToLeft } from '../../hooks/use-right-to-left'
import { DrawnIcon } from '../drawn-icon'
import { straightLines } from '../icon/shapes'
import { menuShapes } from '../single/menu-glyph'
import { IconLayer, type MovingIconLook, SplitIconLayers } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingMenuProps extends MovingIconLook {
  moveOn: unknown
}

// The still icon is one path of three lines, from top to bottom. Here each line
// is a drawing of its own, so it can move alone.
const menuLines = menuShapes.flatMap(function readLines(shape) {
  return shape.lines
})
const topShapes = [straightLines(...menuLines.slice(0, 1))]
const middleShapes = [straightLines(...menuLines.slice(1, 2))]
const bottomShapes = [straightLines(...menuLines.slice(2))]

// The lines nudge forward one after the other, as a list that opens.
export function MovingMenu({ moveOn, size = 24, ...look }: MovingMenuProps) {
  const progress = useIconMove(moveOn)
  const isRightToLeft = useRightToLeft()
  let nudge = (3 * size) / 24

  if (isRightToLeft) {
    nudge = -nudge
  }

  const topNudge = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, nudge, 0, 0],
  })
  const middleNudge = progress.interpolate({
    inputRange: [0, 0.2, 0.5, 0.8, 1],
    outputRange: [0, 0, nudge, 0, 0],
  })
  const bottomNudge = progress.interpolate({
    inputRange: [0, 0.4, 0.7, 1],
    outputRange: [0, 0, nudge, 0],
  })

  return (
    <SplitIconLayers
      progress={progress}
      size={size}
      stillIcon={<DrawnIcon {...look} shapes={menuShapes} width={size} />}
    >
      <IconLayer motion={{ transform: [{ translateX: topNudge }] }}>
        <DrawnIcon {...look} shapes={topShapes} width={size} />
      </IconLayer>
      <IconLayer motion={{ transform: [{ translateX: middleNudge }] }}>
        <DrawnIcon {...look} shapes={middleShapes} width={size} />
      </IconLayer>
      <IconLayer motion={{ transform: [{ translateX: bottomNudge }] }}>
        <DrawnIcon {...look} shapes={bottomShapes} width={size} />
      </IconLayer>
    </SplitIconLayers>
  )
}
