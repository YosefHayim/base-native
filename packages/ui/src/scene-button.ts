import { drawOval, round, writePoint } from './scene-motion'
import type { Point } from './spread-outlines'
import { drawSunAndMoon } from './sun-and-moon'
import type { SceneShape } from './theme-scene'

interface RoundButton {
  place: Point
  // 0 is the sun, 1 the moon.
  turned: number
  isMirrored: boolean
  wide?: number
  high?: number
  rotation?: number
  signScale?: number
}

export const SCENE_BUTTON_RADIUS = 18

const SIGN_SCALE = 1.35
const LINE = 1.5

// The round button of a scene. Its foot stays where it is, so it can be squeezed.
export function drawRoundButton({
  place,
  turned,
  isMirrored,
  wide = 1,
  high = 1,
  rotation = 0,
  signScale = 1,
}: RoundButton): SceneShape[] {
  const middleY = place.y + SCENE_BUTTON_RADIUS * (1 - high)
  const middle = writePoint({ x: place.x, y: middleY })
  const button = `translate(${middle}) scale(${round(wide)} ${round(high)})`

  const face: SceneShape = {
    path: drawOval({ x: 0, y: 0 }, SCENE_BUTTON_RADIUS, SCENE_BUTTON_RADIUS),
    transform: button,
    fill: 'fill',
  }

  if (signScale < 0.02) {
    return [face]
  }

  const { disc, rays, rayWidth } = drawSunAndMoon(turned)
  const scale = signScale * SIGN_SCALE
  const across = scale * (1 - 2 * Number(isMirrored))
  const size = `${round(across)} ${round(scale)}`
  const transform = `${button} rotate(${round(rotation)}) scale(${size}) translate(-8 -8)`

  // The lines keep their width while the sign shrinks, down to a small one.
  const thinning = SIGN_SCALE * Math.max(signScale, 0.6)

  return [
    face,
    { path: disc, transform, stroke: 'ink', strokeWidth: LINE / thinning },
    { path: rays, transform, stroke: 'ink', strokeWidth: rayWidth / thinning },
  ]
}
