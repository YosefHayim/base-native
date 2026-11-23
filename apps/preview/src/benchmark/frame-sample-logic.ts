const FRAME_BUDGET_MILLISECONDS = 16.67

export interface FrameReport {
  runId: number
  sampleCount: number
  medianFrameMilliseconds: number
  maxFrameMilliseconds: number
  droppedFrameCount: number
}

function compareFrameDuration(left: number, right: number) {
  return left - right
}

function isDroppedFrame(frameDuration: number) {
  return frameDuration > FRAME_BUDGET_MILLISECONDS
}

function pickLargerFrame(largest: number, frameDuration: number) {
  const isLarger = frameDuration > largest

  if (isLarger) {
    return frameDuration
  }

  return largest
}

export function summarizeFrames(
  frameMilliseconds: readonly number[],
  runId: number,
): FrameReport | null {
  const isEmpty = frameMilliseconds.length == 0

  if (isEmpty) {
    return null
  }

  const ordered = [...frameMilliseconds].sort(compareFrameDuration)
  const middleIndex = Math.floor(ordered.length / 2)
  const medianFrameMilliseconds = ordered[middleIndex]

  const isMedianMissing = medianFrameMilliseconds == null

  if (isMedianMissing) {
    return null
  }

  const maxFrameMilliseconds = frameMilliseconds.reduce(pickLargerFrame, 0)
  const droppedFrames = frameMilliseconds.filter(isDroppedFrame)

  return {
    runId,
    sampleCount: frameMilliseconds.length,
    medianFrameMilliseconds,
    maxFrameMilliseconds,
    droppedFrameCount: droppedFrames.length,
  }
}
