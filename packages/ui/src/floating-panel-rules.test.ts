import { describe, expect, test } from 'vitest'

import { placePanel, spanPanel } from './floating-panel-rules'

const field = { x: 20, y: 300, width: 200, height: 36 }
const phone = { windowHeight: 800, canShrink: true }

describe('an open panel', function describePanel() {
  test('hangs under its field', function hangUnder() {
    expect(placePanel({ ...phone, anchor: field, panelHeight: 300 })).toEqual({
      top: 340,
      maxHeight: 452,
    })
  })

  test('opens upward near the bottom of the window', function openUp() {
    const lowField = { ...field, y: 700 }

    const upward = { bottom: 104, maxHeight: 688 }
    const panel = { ...phone, anchor: lowField, panelHeight: 300 }

    expect(placePanel(panel)).toEqual(upward)
    expect(placePanel({ ...panel, canShrink: false })).toEqual(upward)
  })

  test('stays above a keyboard that covers its field', function clearKeys() {
    const coveredField = { ...field, y: 730 }
    const panel = { ...phone, anchor: coveredField, windowHeight: 540 }

    expect(placePanel({ ...panel, panelHeight: 300 })).toEqual({
      bottom: 8,
      maxHeight: 524,
    })
  })

  test('that fits nowhere shrinks on the larger side', function shrink() {
    const highField = { ...field, y: 200 }
    const lowField = { ...field, y: 500 }

    expect(
      placePanel({ ...phone, anchor: highField, panelHeight: 700 }),
    ).toEqual({ top: 240, maxHeight: 552 })
    expect(
      placePanel({ ...phone, anchor: lowField, panelHeight: 700 }),
    ).toEqual({ bottom: 304, maxHeight: 488 })
  })

  test('that cannot shrink stays whole within the window', function stay() {
    const place = placePanel({
      anchor: { ...field, y: 150 },
      panelHeight: 300,
      windowHeight: 360,
      canShrink: false,
    })

    expect(place.top).toBe(52)
  })

  test('is as wide as its field, within its own limits', function fitWidth() {
    const span = {
      anchor: field,
      windowWidth: 390,
      leastWidth: 0,
      mostWidth: 360,
      isRightToLeft: false,
    }

    expect(spanPanel(span)).toEqual({ left: 20, width: 200 })
    expect(spanPanel({ ...span, leastWidth: 280 }).width).toBe(280)
    expect(spanPanel({ ...span, mostWidth: 150 }).width).toBe(150)
  })

  test('never leaves the window at the side', function stayInWindow() {
    const span = {
      anchor: { ...field, x: 250, width: 100 },
      windowWidth: 390,
      leastWidth: 280,
      mostWidth: 360,
      isRightToLeft: false,
    }

    expect(spanPanel(span)).toEqual({ left: 102, width: 280 })
    expect(spanPanel({ ...span, windowWidth: 240 })).toEqual({
      left: 8,
      width: 224,
    })
  })

  test('starts at the right edge from right to left', function startRight() {
    const span = {
      anchor: { ...field, x: 100 },
      windowWidth: 390,
      leastWidth: 280,
      mostWidth: 360,
      isRightToLeft: true,
    }

    expect(spanPanel(span)).toEqual({ left: 20, width: 280 })
  })
})
