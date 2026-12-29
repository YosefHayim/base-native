import { useMovingPose } from '../hooks/use-moving-pose'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../motion/moving-marker-shape'
import type { BoxPoint, Thread } from './gradient-picker-beads'

interface MovingPoint {
  x: Spring
  y: Spring
}

interface SwingingThread {
  start: MovingPoint
  end: MovingPoint
}

interface PointMove {
  point: MovingPoint
  goal: BoxPoint
  seconds: number
}

const SWING = { stiffness: 260, damping: 0.82 }
const LOOSE_PULL = { stiffness: 520, damping: 0.38 }
const HELD_PULL = { stiffness: 2600, damping: 1 }

// The box is only 1 wide in shares, and a spring counts in points.
const POINTS_PER_BOX = 400

// Turned to another side, the thread swings there and takes its beads along.
export function useSwingingThread(thread: Thread): Thread {
  const pose = useMovingPose<SwingingThread>({
    restingPose: {
      start: createStillPoint(thread.start),
      end: createStillPoint(thread.end),
    },
    movePose: function moveEnds({ pose: currentPose, seconds }) {
      return {
        start: movePoint({
          point: currentPose.start,
          goal: thread.start,
          seconds,
        }),
        end: movePoint({ point: currentPose.end, goal: thread.end, seconds }),
      }
    },
    isStill: function areEndsStill(currentPose) {
      return (
        isPointStill(currentPose.start, thread.start) &&
        isPointStill(currentPose.end, thread.end)
      )
    },
  })

  return { start: readPoint(pose.start), end: readPoint(pose.end) }
}

// How far a bead hangs beside the thread, in points. It follows the finger
// closely, and swings back like on a real thread when it is let go.
export function useSpringyPull(goal: number, isHeld: boolean): number {
  let feel = LOOSE_PULL

  if (isHeld) {
    feel = HELD_PULL
  }

  const pull = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose: function movePull({ pose, seconds }) {
      return moveSpring({ spring: pose, goal, seconds, ...feel })
    },
    isStill: function isPullStill(pose) {
      return isSpringStill(pose, goal)
    },
  })

  return pull.at
}

function createStillPoint(point: BoxPoint): MovingPoint {
  return {
    x: { at: point.x * POINTS_PER_BOX, speed: 0 },
    y: { at: point.y * POINTS_PER_BOX, speed: 0 },
  }
}

function movePoint({ point, goal, seconds }: PointMove): MovingPoint {
  return {
    x: moveSpring({
      spring: point.x,
      goal: goal.x * POINTS_PER_BOX,
      seconds,
      ...SWING,
    }),
    y: moveSpring({
      spring: point.y,
      goal: goal.y * POINTS_PER_BOX,
      seconds,
      ...SWING,
    }),
  }
}

function isPointStill(point: MovingPoint, goal: BoxPoint): boolean {
  return (
    isSpringStill(point.x, goal.x * POINTS_PER_BOX) &&
    isSpringStill(point.y, goal.y * POINTS_PER_BOX)
  )
}

function readPoint(point: MovingPoint): BoxPoint {
  return { x: point.x.at / POINTS_PER_BOX, y: point.y.at / POINTS_PER_BOX }
}
