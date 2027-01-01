import { flushSync } from 'react-dom'
import { spyOn } from 'storybook/test'

const FRAME_MILLISECONDS = 1000 / 60

// Holds the pictures of a movement, so a story can look at each one for as long
// as it needs, also on a slow computer.
export function holdFrames() {
  const waiting = new Map<number, FrameRequestCallback>()
  let lastRequest = 0
  let now = performance.now()

  const request = spyOn(window, 'requestAnimationFrame')
  const cancel = spyOn(window, 'cancelAnimationFrame')

  request.mockImplementation(function holdFrame(drawFrame) {
    lastRequest += 1
    waiting.set(lastRequest, drawFrame)

    return lastRequest
  })

  cancel.mockImplementation(function forgetFrame(requestNumber) {
    if (requestNumber != null) {
      waiting.delete(requestNumber)
    }
  })

  function showNextFrame() {
    const frames = [...waiting.values()]

    waiting.clear()
    now += FRAME_MILLISECONDS

    // Otherwise React may draw later, while the story already looks.
    flushSync(function drawFrames() {
      for (const drawFrame of frames) {
        drawFrame(now)
      }
    })
  }

  function letFramesGo() {
    request.mockRestore()
    cancel.mockRestore()

    for (const drawFrame of waiting.values()) {
      requestAnimationFrame(drawFrame)
    }
  }

  return { showNextFrame, letFramesGo }
}
