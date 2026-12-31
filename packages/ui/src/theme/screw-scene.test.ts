import { expect, test } from 'vitest'

import { screwScene } from './screw-scene'
import { drawScene, RESTING_PROMISE } from './theme-scene/theme-scene'

const SCREENS = [
  { width: 320, height: 240, button: { x: 292, y: 28 } },
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 1440, height: 900, button: { x: 1400, y: 32 } },
]
const FRAMES = 96

test('the light page has no round corners left once it hangs straight', function losesCorners() {
  for (const screen of SCREENS) {
    let straightPictures = 0

    for (const frame of Array(FRAMES).keys()) {
      const { pieces } = drawScene(screwScene, {
        ...screen,
        isGettingDark: false,
        promise: RESTING_PROMISE,
        action: { kind: 'pressed', time: frame / FRAMES },
      })
      const board = pieces.at(-1)?.board
      const hangsStraight = frame > FRAMES * 0.65

      if (board != null && hangsStraight) {
        straightPictures += 1
        expect(board.corner, `${frame}`).toBeLessThan(2)
      }
    }

    expect(straightPictures).toBeGreaterThan(20)
  }
})
