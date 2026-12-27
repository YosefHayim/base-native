import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { effectClock, LONGEST_STEP_MILLISECONDS } from './clock'

type Frame = (frameTime: number) => void

const waitingFrames = new Map<number, Frame>()
let latestFrameId = 0

function showNextFrame(frameTime: number) {
  const frames = [...waitingFrames.values()]

  waitingFrames.clear()

  for (const frame of frames) {
    frame(frameTime)
  }
}

function createBox() {
  const drawnAt: number[] = []

  function drawBox(clockMilliseconds: number) {
    drawnAt.push(clockMilliseconds)
  }

  return { drawBox, drawnAt }
}

function readLastStep(drawnAt: number[]) {
  const [before = 0, now = 0] = drawnAt.slice(-2)

  return now - before
}

const firstBox = createBox()
const secondBox = createBox()

beforeEach(function countFrames() {
  vi.stubGlobal('requestAnimationFrame', function askForFrame(frame: Frame) {
    latestFrameId += 1
    waitingFrames.set(latestFrameId, frame)

    return latestFrameId
  })

  vi.stubGlobal('cancelAnimationFrame', function forgetFrame(frameId: number) {
    waitingFrames.delete(frameId)
  })
})

afterEach(function stopClock() {
  effectClock.leave(firstBox.drawBox)
  effectClock.leave(secondBox.drawBox)
  effectClock.resume()
  firstBox.drawnAt.length = 0
  secondBox.drawnAt.length = 0
  vi.unstubAllGlobals()
})

describe('the clock of all theme effects', function describeClock() {
  test('one clock moves every box in view', function moveTwoBoxes() {
    effectClock.follow(firstBox.drawBox)
    effectClock.follow(secondBox.drawBox)
    showNextFrame(1000)
    showNextFrame(1016)

    expect(waitingFrames.size).toBe(1)
    expect(readLastStep(firstBox.drawnAt)).toBe(16)
    expect(secondBox.drawnAt).toEqual(firstBox.drawnAt)
  })

  test('a box out of view is not drawn', function scrollOneAway() {
    effectClock.follow(firstBox.drawBox)
    effectClock.follow(secondBox.drawBox)
    showNextFrame(1000)
    effectClock.leave(firstBox.drawBox)

    const drawnWhileSeen = firstBox.drawnAt.length

    showNextFrame(1016)

    expect(firstBox.drawnAt).toHaveLength(drawnWhileSeen)
    expect(readLastStep(secondBox.drawnAt)).toBe(16)
  })

  test('the clock stops when no box is in view', function scrollAllAway() {
    effectClock.follow(firstBox.drawBox)
    showNextFrame(1000)
    effectClock.leave(firstBox.drawBox)

    expect(waitingFrames.size).toBe(0)
  })

  test('while paused no box moves, and a box that comes into view is still drawn', function pauseAll() {
    effectClock.follow(firstBox.drawBox)
    showNextFrame(1000)
    effectClock.pause()
    effectClock.follow(secondBox.drawBox)

    expect(waitingFrames.size).toBe(0)
    expect(secondBox.drawnAt).toHaveLength(1)
  })

  test('after a pause the boxes go on from where they stopped', function resumeAll() {
    effectClock.follow(firstBox.drawBox)
    showNextFrame(1000)
    effectClock.pause()
    effectClock.resume()
    showNextFrame(9000)

    expect(readLastStep(firstBox.drawnAt)).toBe(0)
  })

  test('after a hidden tab the boxes do not jump ahead', function hideTab() {
    effectClock.follow(firstBox.drawBox)
    showNextFrame(1000)
    showNextFrame(61000)

    expect(readLastStep(firstBox.drawnAt)).toBe(LONGEST_STEP_MILLISECONDS)
  })
})
