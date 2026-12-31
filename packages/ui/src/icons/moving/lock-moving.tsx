import { DrawnIcon } from '../drawn-icon'
import { lockShapes } from '../single/lock-glyph'
import { unlockShapes } from '../single/unlock-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingLockProps extends MovingIconLook {
  isLocked: boolean
}

function pickShackle(isLocked: boolean) {
  if (isLocked) {
    return lockShapes.slice(1)
  }

  return unlockShapes.slice(1)
}

// The body stays, and the shackle jumps up as it opens or closes.
export function MovingLock({ isLocked, size = 24, ...look }: MovingLockProps) {
  const progress = useIconMove(isLocked)
  const lockBody = lockShapes.slice(0, 1)
  const shackle = pickShackle(isLocked)
  const jump = progress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [0, (-3 * size) / 24, 0],
  })

  return (
    <IconLayers size={size}>
      <IconLayer>
        <DrawnIcon {...look} shapes={lockBody} width={size} />
      </IconLayer>
      <IconLayer motion={{ transform: [{ translateY: jump }] }}>
        <DrawnIcon {...look} shapes={shackle} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
