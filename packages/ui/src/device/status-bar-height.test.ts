import { describe, expect, test } from 'vitest'

import { splitBars } from './status-bar-height'

const UPRIGHT = { width: 400, height: 900 }
const ON_ITS_SIDE = { width: 900, height: 400 }

describe('the bars of an Android phone', function describeBars() {
  test('the clock bar is at the top, the rest is at the bottom', function splitsBoth() {
    const bars = splitBars({
      screen: UPRIGHT,
      window: { width: 400, height: 836 },
      statusBar: 40,
      bottomBarAtStart: 24,
    })

    expect(bars).toEqual({ top: 40, bottom: 24 })
  })

  test('a hidden clock bar takes no room', function hidesTop() {
    const bars = splitBars({
      screen: UPRIGHT,
      window: { width: 400, height: 876 },
      statusBar: 40,
      bottomBarAtStart: 24,
    })

    expect(bars).toEqual({ top: 0, bottom: 24 })
  })

  test('on its side the three buttons stand beside the page, not below it', function turnsPhone() {
    const bars = splitBars({
      screen: ON_ITS_SIDE,
      window: { width: 852, height: 376 },
      statusBar: 40,
      bottomBarAtStart: 48,
    })

    expect(bars).toEqual({ top: 24, bottom: 0 })
  })

  test('an app that draws under the bars measures from the top of the screen', function drawsUnder() {
    const bars = splitBars({
      screen: UPRIGHT,
      window: UPRIGHT,
      statusBar: 40,
      bottomBarAtStart: 0,
    })

    expect(bars).toEqual({ top: 0, bottom: 0 })
  })
})
