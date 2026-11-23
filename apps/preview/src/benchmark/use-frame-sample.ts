import { useEffect, useState } from 'react'

import { type FrameReport, summarizeFrames } from './frame-sample-logic'

const WARMUP_FRAME_COUNT = 8
const MEASURED_FRAME_COUNT = 120

export interface FrameSampleRequest {
  runId: number
}

interface FrameSample {
  renderTick: number
  frameReport: FrameReport | null
}

function readRunId(request: FrameSampleRequest | null) {
  const isStopped = request == null

  if (isStopped) {
    return null
  }

  return request.runId
}

export function useFrameSample(
  request: FrameSampleRequest | null,
): FrameSample {
  const [renderTick, setRenderTick] = useState(0)
  const [frameReport, setFrameReport] = useState<FrameReport | null>(null)
  const [watchedRunId, setWatchedRunId] = useState<number | null>(null)
  const requestRunId = readRunId(request)
  const isNewRun = requestRunId != watchedRunId

  if (isNewRun) {
    setWatchedRunId(requestRunId)
    setRenderTick(0)
    setFrameReport(null)
  }

  useEffect(
    function watchFrames() {
      const isStopped = request == null

      if (isStopped) {
        return
      }

      const runId = request.runId
      const frameMilliseconds: number[] = []
      let lastTimestamp = performance.now()
      let animationFrameId = 0
      const framesNeeded = WARMUP_FRAME_COUNT + MEASURED_FRAME_COUNT

      function recordFrame(timestamp: number) {
        const frameDuration = timestamp - lastTimestamp
        lastTimestamp = timestamp
        frameMilliseconds.push(frameDuration)
        setRenderTick(frameMilliseconds.length)

        const hasEnoughFrames = frameMilliseconds.length >= framesNeeded

        if (hasEnoughFrames) {
          const measuredFrames = frameMilliseconds.slice(WARMUP_FRAME_COUNT)
          const nextReport = summarizeFrames(measuredFrames, runId)
          setFrameReport(nextReport)
          return
        }

        animationFrameId = requestAnimationFrame(recordFrame)
      }

      animationFrameId = requestAnimationFrame(recordFrame)

      return function stopWatchingFrames() {
        cancelAnimationFrame(animationFrameId)
      }
    },
    [request],
  )

  return { renderTick, frameReport }
}
