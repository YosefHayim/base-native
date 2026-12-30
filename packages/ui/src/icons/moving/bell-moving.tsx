import { DrawnIcon } from '../drawn-icon'
import { bellShapes } from '../single/bell-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingBellProps extends MovingIconLook {
  // The bell rings once each time this changes, such as a number of messages.
  moveOn: unknown
}

export function MovingBell({ moveOn, size = 24, ...look }: MovingBellProps) {
  const progress = useIconMove(moveOn)
  const swing = progress.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: ['0deg', '16deg', '-12deg', '6deg', '0deg'],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{ transform: [{ rotate: swing }], transformOrigin: '50% 12%' }}
      >
        <DrawnIcon {...look} shapes={bellShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
