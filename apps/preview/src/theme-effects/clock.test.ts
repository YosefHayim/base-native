import type { ThemeMode } from 'touchmade/theme-toggle'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { effectClock, LONGEST_STEP_MILLISECONDS } from './clock'
import {
  calmDown,
  type EffectMoment,
  type LeftOutMovement,
  MOVE_MILLISECONDS,
  readEffectMoment,
} from './loop'
import { isPageEffectPlaying } from './page-effect'
import { readStartTime } from './wall'

vi.mock('./page-effect')

const pageEffect = vi.mocked(isPageEffectPlaying)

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

  test('while an effect plays over the whole page the boxes rest, then go on without a jump', function playOnPage() {
    const startTime = -MOVE_MILLISECONDS / 2
    const leftOut: LeftOutMovement = { newTheme: null }
    const shown: EffectMoment[] = []

    function drawBox(clockMilliseconds: number, isPagePlaying: boolean) {
      const moment = readEffectMoment(clockMilliseconds % 100, startTime)

      shown.push(calmDown(moment, leftOut, isPagePlaying))
    }

    effectClock.follow(drawBox)
    showNextFrame(1000)
    pageEffect.mockReturnValue(true)
    showNextFrame(1016)
    showNextFrame(1800)
    pageEffect.mockReturnValue(false)
    showNextFrame(1816)
    effectClock.leave(drawBox)

    const [first, beforeEffect, whileEffect, afterEffect] = shown

    expect(first?.progress).toBeLessThan(1)
    expect(beforeEffect?.progress).toBeLessThan(1)
    expect(whileEffect).toEqual({ newTheme: 'dark', progress: 1 })
    expect(afterEffect).toEqual(whileEffect)
    expect(shown).toHaveLength(4)
  })

  test.each([2, 3])(
    'in %i columns, four neighbors that come into view one after another and are paused still change at most three times a second',
    function followFourNeighbors(columns) {
      const places = [0, 1, columns, columns + 1]
      const changes: number[] = []
      let wallTime = 0

      const drawBoxes = places.map(function createNeighbor(place) {
        const startTime = readStartTime(place)
        let shownTheme: ThemeMode | null = null

        return function rememberChange(clockMilliseconds: number) {
          const { newTheme } = readEffectMoment(clockMilliseconds, startTime)

          if (shownTheme != null && newTheme != shownTheme) {
            changes.push(wallTime)
          }

          shownTheme = newTheme
        }
      })

      function playFor(milliseconds: number) {
        const end = wallTime + milliseconds

        while (wallTime < end) {
          wallTime += 10
          showNextFrame(wallTime)
        }
      }

      for (const drawBox of drawBoxes) {
        effectClock.follow(drawBox)
        playFor(700)
      }

      for (const milliseconds of [2150, 3300, 8000]) {
        playFor(milliseconds)
        effectClock.pause()
        playFor(250)
        effectClock.resume()
      }

      for (const drawBox of drawBoxes) {
        effectClock.leave(drawBox)
      }

      const changesInNextSecond = changes.map(function countChanges(change) {
        return changes.filter(function isInSameSecond(otherChange) {
          return otherChange >= change && otherChange <= change + 1000
        }).length
      })

      expect(changes.length).toBeGreaterThan(20)
      expect(Math.max(...changesInNextSecond)).toBeLessThanOrEqual(3)
    },
  )

  test('after a hidden tab the boxes do not jump ahead', function hideTab() {
    effectClock.follow(firstBox.drawBox)
    showNextFrame(1000)
    showNextFrame(61000)

    expect(readLastStep(firstBox.drawnAt)).toBe(LONGEST_STEP_MILLISECONDS)
  })
})
