const FRAME_SECONDS = 1 / 60

interface FrameTime {
  seconds: number
  step: number
}

// Moves a drawing forward one screen frame at a time, as a phone would.
export function playFrames(
  seconds: number,
  moveOneFrame: (frame: FrameTime) => void,
) {
  const frameCount = Math.round(seconds / FRAME_SECONDS)

  for (const frame of Array(frameCount).keys()) {
    moveOneFrame({ seconds: frame * FRAME_SECONDS, step: FRAME_SECONDS })
  }
}
