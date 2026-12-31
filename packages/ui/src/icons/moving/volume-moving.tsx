import { DrawnIcon } from '../drawn-icon'
import { muteShapes } from '../single/mute-glyph'
import { volumeShapes } from '../single/volume-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingVolumeProps extends MovingIconLook {
  // Without sound, a cross stands where the waves were.
  isMuted: boolean
}

const speakerShapes = volumeShapes.slice(0, 1)
const waveShapes = volumeShapes.slice(1)
const crossShapes = muteShapes.slice(1)

// The speaker stays. Its waves go back into it and a cross comes out, or the
// other way around.
export function MovingVolume({
  isMuted,
  size = 24,
  ...look
}: MovingVolumeProps) {
  const progress = useIconMove(isMuted)
  const appearing = {
    opacity: progress.interpolate({
      inputRange: [0, 0.4, 0.7, 1],
      outputRange: [0, 0, 1, 1],
    }),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 0.4, 0.8, 1],
          outputRange: [0.4, 0.4, 1.12, 1],
        }),
      },
    ],
  }
  const disappearing = {
    opacity: progress.interpolate({
      inputRange: [0, 0.4, 1],
      outputRange: [1, 0, 0],
    }),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [1, 0.4, 0.4],
        }),
      },
    ],
  }
  let waveMotion = appearing
  let crossMotion = disappearing

  if (isMuted) {
    waveMotion = disappearing
    crossMotion = appearing
  }

  return (
    <IconLayers size={size}>
      <IconLayer>
        <DrawnIcon {...look} shapes={speakerShapes} width={size} />
      </IconLayer>
      <IconLayer motion={waveMotion}>
        <DrawnIcon {...look} shapes={waveShapes} width={size} />
      </IconLayer>
      <IconLayer motion={crossMotion}>
        <DrawnIcon {...look} shapes={crossShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
