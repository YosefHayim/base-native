import { isPageEffectPlaying } from './page-effect'

type DrawBox = (clockMilliseconds: number, isPagePlaying: boolean) => void

// A browser draws nothing in a hidden tab. After it, the boxes go on from where
// they stopped instead of jumping ahead.
export const LONGEST_STEP_MILLISECONDS = 100

const seenBoxes = new Set<DrawBox>()

let clockMilliseconds = 0
let isPaused = false
let areBoxesResting = false
let nextFrame: number | null = null
let lastFrameTime: number | null = null

// One clock moves all boxes. It runs only while a box can be seen.
export const effectClock = {
  follow(drawBox: DrawBox) {
    seenBoxes.add(drawBox)
    drawBox(clockMilliseconds, isPageEffectPlaying())
    startFrames()
  },

  leave(drawBox: DrawBox) {
    seenBoxes.delete(drawBox)

    if (seenBoxes.size == 0) {
      stopFrames()
    }
  },

  pause() {
    isPaused = true
    stopFrames()
  },

  resume() {
    isPaused = false
    startFrames()
  },
}

function startFrames() {
  if (isPaused || seenBoxes.size == 0 || nextFrame != null) {
    return
  }

  nextFrame = requestAnimationFrame(drawFrame)
}

function stopFrames() {
  if (nextFrame != null) {
    cancelAnimationFrame(nextFrame)
  }

  nextFrame = null
  lastFrameTime = null
}

function drawFrame(frameTime: number) {
  nextFrame = requestAnimationFrame(drawFrame)

  // The boxes rest while an effect plays over the whole page. They are drawn once
  // more for that, before the browser takes its picture of the page.
  if (isPageEffectPlaying()) {
    lastFrameTime = frameTime
    letBoxesRest()

    return
  }

  areBoxesResting = false

  const passed = frameTime - (lastFrameTime ?? frameTime)

  clockMilliseconds += Math.min(passed, LONGEST_STEP_MILLISECONDS)
  lastFrameTime = frameTime

  for (const drawBox of seenBoxes) {
    drawBox(clockMilliseconds, false)
  }
}

function letBoxesRest() {
  if (areBoxesResting) {
    return
  }

  areBoxesResting = true

  for (const drawBox of seenBoxes) {
    drawBox(clockMilliseconds, true)
  }
}
