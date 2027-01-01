import { beforeEach, describe, expect, test } from 'vitest'

import { type EffectMoment, MOVE_MILLISECONDS, readEffectMoment } from './loop'
import { createSmallBox } from './small-box'

const FRAME_MILLISECONDS = 16

const shownMoments: EffectMoment[] = []

function createBox() {
  return createSmallBox({
    readMoment(clockMilliseconds) {
      return readEffectMoment(clockMilliseconds, 0)
    },
    show(moment) {
      shownMoments.push(moment)
    },
  })
}

type SmallBox = ReturnType<typeof createBox>

function playFor(box: SmallBox, from: number, until: number) {
  let time = from

  while (time <= until) {
    box.drawAt(time)
    time += FRAME_MILLISECONDS
  }
}

// From one picture to the next: the end of a movement is where the other starts.
function readDarkness({ newTheme, progress }: EffectMoment): number {
  if (newTheme == 'dark') {
    return progress
  }

  return 1 - progress
}

function findLargestJump(): number {
  const steps = shownMoments.slice(1).map(function measureStep(moment, place) {
    const before = shownMoments[place] ?? moment

    return Math.abs(readDarkness(moment) - readDarkness(before))
  })

  return Math.max(...steps)
}

const LARGEST_STEP = (FRAME_MILLISECONDS * 1.5) / MOVE_MILLISECONDS

beforeEach(function forgetPictures() {
  shownMoments.length = 0
})

describe('a small box on the wall', function describeBox() {
  test('shows the light page before the clock reaches it', function startsLight() {
    createBox()

    expect(shownMoments).toEqual([{ newTheme: 'light', progress: 1 }])
  })

  test.each([200, 900, 2200, 3000])(
    'that comes into view %i milliseconds into its round never jumps',
    function joinsLate(clockMilliseconds) {
      const box = createBox()

      playFor(box, clockMilliseconds, clockMilliseconds + 9000)

      expect(shownMoments.length).toBeGreaterThan(50)
      expect(findLargestJump()).toBeLessThan(LARGEST_STEP)
    },
  )

  test.each([100, 1200, 1900, 3400])(
    'that comes back %i milliseconds after it was scrolled away never jumps',
    function comesBack(awayMilliseconds) {
      const box = createBox()

      playFor(box, 0, 400)
      box.rest()

      // Nobody sees how it finishes its movement.
      shownMoments.splice(0, shownMoments.length - 1)
      playFor(box, 400 + awayMilliseconds, 400 + awayMilliseconds + 9000)

      expect(shownMoments[0]).toEqual({ newTheme: 'dark', progress: 1 })
      expect(shownMoments.length).toBeGreaterThan(50)
      expect(findLargestJump()).toBeLessThan(LARGEST_STEP)
    },
  )

  test('isn’t drawn again while it stands still', function drawsOnce() {
    const box = createBox()

    playFor(box, MOVE_MILLISECONDS, MOVE_MILLISECONDS + 300)

    expect(shownMoments).toHaveLength(1)
  })
})
