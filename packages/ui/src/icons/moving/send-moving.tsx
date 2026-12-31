import { useRightToLeft } from '../../hooks/use-right-to-left'
import { DrawnIcon } from '../drawn-icon'
import { sendShapes } from '../single/send-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingSendProps extends MovingIconLook {
  moveOn: unknown
}

// The plane flies off the way it points, and comes back from behind.
export function MovingSend({ moveOn, size = 24, ...look }: MovingSendProps) {
  const progress = useIconMove(moveOn)
  const isRightToLeft = useRightToLeft()
  const upward = (-10 * size) / 24
  let forward = (10 * size) / 24

  // The drawing turns around by itself, but its flight doesn't.
  if (isRightToLeft) {
    forward = -forward
  }

  // It changes sides between 0.5 and 0.51, while nobody can see it.
  const flightTimes = [0, 0.5, 0.51, 1]
  const flyForward = progress.interpolate({
    inputRange: flightTimes,
    outputRange: [0, forward, -forward, 0],
  })
  const flyUp = progress.interpolate({
    inputRange: flightTimes,
    outputRange: [0, upward, -upward, 0],
  })
  const fade = progress.interpolate({
    inputRange: flightTimes,
    outputRange: [1, 0, 0, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          opacity: fade,
          transform: [{ translateX: flyForward }, { translateY: flyUp }],
        }}
      >
        <DrawnIcon
          {...look}
          shapes={sendShapes}
          turnsInRightToLeft={true}
          width={size}
        />
      </IconLayer>
    </IconLayers>
  )
}
