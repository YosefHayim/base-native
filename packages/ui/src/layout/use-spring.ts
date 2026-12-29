import { useMovingPose } from '../hooks/use-moving-pose'
import { useMarkerStrength } from '../hooks/use-selection-motion'
import {
  isSpringStill,
  moveSpring,
  pickMarkerFeel,
  type Spring,
} from '../motion/moving-marker-shape'

// The front arrives first and may pass its goal a little, the back follows.
export type SpringEdge = 'front' | 'back'

// One number that moves to its goal the way choices move in this app. Points and
// percents work, shares from 0 to 1 are too small to be told apart.
export function useSpring(goal: number, edge: SpringEdge): number {
  const strength = useMarkerStrength()
  const { leading, following } = pickMarkerFeel(strength)
  let pull = following

  if (edge == 'front') {
    pull = leading
  }

  const spring = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose: function moveToGoal({ pose, seconds }) {
      return moveSpring({ spring: pose, goal, ...pull, seconds })
    },
    isStill: function isAtGoal(pose) {
      return isSpringStill(pose, goal)
    },
  })

  return spring.at
}

export function useShare(isOn: boolean, edge: SpringEdge): number {
  const percent = useSpring(Number(isOn) * 100, edge)

  return percent / 100
}
