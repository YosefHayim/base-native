import { DrawnIcon } from '../drawn-icon'
import { pauseShapes } from '../single/pause-glyph'
import { playShapes } from '../single/play-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingPlayProps extends MovingIconLook {
  // While something plays, the icon shows the way to pause it.
  isPlaying: boolean
}

function pickShapes(isPlaying: boolean) {
  if (isPlaying) {
    return pauseShapes
  }

  return playShapes
}

export function MovingPlay({ isPlaying, size = 24, ...look }: MovingPlayProps) {
  const progress = useIconMove(isPlaying)
  const shapes = pickShapes(isPlaying)
  const turn = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '0deg'],
  })
  const grow = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ transform: [{ rotate: turn }, { scale: grow }] }}>
        <DrawnIcon {...look} shapes={shapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
