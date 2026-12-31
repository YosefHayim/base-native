import { DrawnIcon } from '../drawn-icon'
import { eyeShapes } from '../single/eye-glyph'
import { eyeOffShapes } from '../single/eye-off-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingEyeProps extends MovingIconLook {
  // An open eye while the words can be read, a crossed out one while they can't.
  isShown: boolean
}

const lidShapes = eyeShapes.slice(0, 1)
const pupilShapes = eyeShapes.slice(1)
const crossingShapes = eyeOffShapes.slice(1)

// The eye blinks, and opens again with the pupil or crossed out.
export function MovingEye({ isShown, size = 24, ...look }: MovingEyeProps) {
  const progress = useIconMove(isShown)
  const blink = progress.interpolate({
    inputRange: [0, 0.45, 0.55, 1],
    outputRange: [1, 0.12, 0.12, 1],
  })
  // The pupil and the crossing line change places while the eye is closed.
  const appearing = progress.interpolate({
    inputRange: [0, 0.45, 0.55, 1],
    outputRange: [0, 0, 1, 1],
  })
  const disappearing = progress.interpolate({
    inputRange: [0, 0.45, 0.55, 1],
    outputRange: [1, 1, 0, 0],
  })
  let pupilOpacity = appearing
  let crossingOpacity = disappearing

  if (isShown == false) {
    pupilOpacity = disappearing
    crossingOpacity = appearing
  }

  const eyelids = { transform: [{ scaleY: blink }] }

  return (
    <IconLayers size={size}>
      <IconLayer motion={eyelids}>
        <DrawnIcon {...look} shapes={lidShapes} width={size} />
      </IconLayer>
      <IconLayer motion={[eyelids, { opacity: pupilOpacity }]}>
        <DrawnIcon {...look} shapes={pupilShapes} width={size} />
      </IconLayer>
      <IconLayer motion={[eyelids, { opacity: crossingOpacity }]}>
        <DrawnIcon {...look} shapes={crossingShapes} width={size} />
      </IconLayer>
    </IconLayers>
  )
}
