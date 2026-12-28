const SHORTEST_PAUSE = 2300
const LONGEST_PAUSE = 6500

interface BlinkingFace {
  findIsInView: (answer: (isInView: boolean) => void) => void
  // Called once, a pause before the first blink.
  drawLids: () => void
  blink: () => void
}

// A list keeps many rows ready that nobody sees. Those people don't blink, and
// their closed eyes aren't even drawn, so scrolling past them costs less.
export function blinkWhileInView(face: BlinkingFace): () => void {
  let hasLids = false
  let isOver = false
  let nextBlink = setTimeout(blinkIfSeen, pickPause())

  function blinkIfSeen() {
    nextBlink = setTimeout(blinkIfSeen, pickPause())

    face.findIsInView(function act(isInView) {
      if (isInView == false || isOver) {
        return
      }

      if (hasLids) {
        face.blink()

        return
      }

      hasLids = true
      face.drawLids()
    })
  }

  return function stop() {
    isOver = true
    clearTimeout(nextBlink)
  }
}

// Uneven pauses, so people in a list never blink together.
function pickPause(): number {
  return SHORTEST_PAUSE + Math.random() * (LONGEST_PAUSE - SHORTEST_PAUSE)
}
