import { isPageEffectPlaying } from './page-effect'

type DrawBox = (clockMilliseconds: number) => void

// A browser draws nothing in a hidden tab. After it, the boxes go on from where
// they stopped instead of jumping ahead.
export const LONGEST_STEP_MILLISECONDS = 100

const seenBoxes = new Set<DrawBox>()

let clockMilliseconds = 0
let isPaused = false
let nextFrame: number | null = null
let lastFrameTime: number | null = null

// One clock moves all boxes. It runs only while a box can be seen.
export const effectClock = {
  follow(drawBox: DrawBox) {
    seenBoxes.add(drawBox)
    drawBox(clockMilliseconds)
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

  // While an effect plays over the whole page the time stands still. Every box
  // stays as it is, looks the same in both pictures of the page, and goes on from
  // there afterwards.
  if (isPageEffectPlaying()) {
    lastFrameTime = frameTime

    return
  }

  const passed = frameTime - (lastFrameTime ?? frameTime)

  clockMilliseconds += Math.min(passed, LONGEST_STEP_MILLISECONDS)
  lastFrameTime = frameTime

  for (const drawBox of seenBoxes) {
    drawBox(clockMilliseconds)
  }
}
