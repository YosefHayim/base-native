import { useEffect, useRef, useState } from 'react'

import { useReducedMotion, useTimeScale } from './use-reduced-motion'

interface PoseFrame<Pose> {
  pose: Pose
  seconds: number
}

interface MovingPose<Pose> {
  // Where the movement ends. The first screen shows it at once.
  restingPose: Pose
  // Only for something that appears on its way: the first screen shows this.
  startPose?: Pose
  movePose: (frame: PoseFrame<Pose>) => Pose
  isStill: (pose: Pose) => boolean
}

// Draws picture after picture until everything stands still. A new goal on the
// way keeps the speed, because only the goal changes and never the pose.
export function useMovingPose<Pose>({
  restingPose,
  startPose = restingPose,
  movePose,
  isStill,
}: MovingPose<Pose>): Pose {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const lastFrameTime = useRef<number | null>(null)
  const [pose, setPose] = useState(startPose)

  useEffect(
    function moveUntilStill() {
      if (isStill(pose)) {
        lastFrameTime.current = null
        return
      }

      const nextFrame = requestAnimationFrame(function drawFrame(frameTime) {
        const seconds = readFrameSeconds(lastFrameTime.current, frameTime)

        lastFrameTime.current = frameTime

        if (isMotionReduced) {
          setPose(restingPose)
          return
        }

        // In a calm app the same movement takes longer.
        const nextPose = movePose({ pose, seconds: seconds / timeScale })

        if (isStill(nextPose)) {
          setPose(restingPose)
          return
        }

        setPose(nextPose)
      })

      return function skipFrame() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [pose, restingPose, movePose, isStill, isMotionReduced, timeScale],
  )

  if (isMotionReduced) {
    return restingPose
  }

  return pose
}

export function readFrameSeconds(
  lastFrameTime: number | null,
  frameTime: number,
) {
  if (lastFrameTime == null) {
    return 1 / 60
  }

  return (frameTime - lastFrameTime) / 1000
}
