import { describe, expect, test } from 'vitest'

import {
  findPressedButton,
  isAnchorGone,
  type PanelSide,
  pickPanelSide,
  placePanel,
  readPanelWidths,
  readScrollToRow,
} from './floating-panel-rules'

const phone = { width: 390, height: 800 }
const button = { left: 100, top: 300, width: 100, height: 36 }
const menu = { width: 200, height: 240 }

const room = {
  anchor: button,
  panelSize: menu,
  windowSize: phone,
  gap: 6,
}

const placed = {
  ...room,
  side: 'bottom' as PanelSide,
  align: 'start' as const,
  alignShift: 0,
  isRightToLeft: false,
  canShrink: true,
  coveredTop: null,
}

describe('the side a panel opens to', function describeSide() {
  test('is the wanted one while it fits there', function keepSide() {
    for (const side of ['top', 'bottom'] as const) {
      expect(pickPanelSide({ ...room, side })).toBe(side)
    }
  })

  test('turns away from each of the four edges', function turnAway() {
    const note = { width: 60, height: 60 }
    const small = { ...room, panelSize: note }
    const atTop = { ...button, top: 10 }
    const atBottom = { ...button, top: 750 }
    const atLeft = { ...button, left: 10 }
    const atRight = { ...button, left: 280 }

    expect(pickPanelSide({ ...small, anchor: atTop, side: 'top' })).toBe(
      'bottom',
    )
    expect(pickPanelSide({ ...small, anchor: atBottom, side: 'bottom' })).toBe(
      'top',
    )
    expect(pickPanelSide({ ...small, anchor: atLeft, side: 'left' })).toBe(
      'right',
    )
    expect(pickPanelSide({ ...small, anchor: atRight, side: 'right' })).toBe(
      'left',
    )
  })

  test('is above or below where neither side has room', function goBelow() {
    expect(pickPanelSide({ ...room, side: 'right' })).toBe('bottom')
  })

  test('has more room when the panel fits nowhere', function takeLarger() {
    const long = { ...room, panelSize: { width: 200, height: 900 } }
    const low = { ...button, top: 600 }

    expect(pickPanelSide({ ...long, side: 'top' })).toBe('bottom')
    expect(pickPanelSide({ ...long, anchor: low, side: 'bottom' })).toBe('top')
  })
})

describe('the place of an open panel', function describePlace() {
  test('is the same distance from the button at every side', function keepGap() {
    const note = { width: 60, height: 40 }
    const small = { ...placed, panelSize: note }

    expect(placePanel(small).top).toBe(342)
    expect(placePanel({ ...small, side: 'top' }).top).toBe(254)
    expect(placePanel({ ...small, side: 'right' }).left).toBe(206)
    expect(placePanel({ ...small, side: 'left' }).left).toBe(34)
  })

  test('starts, centers or ends with the button', function alignPanel() {
    expect(placePanel(placed).left).toBe(100)
    expect(placePanel({ ...placed, align: 'center' }).left).toBe(50)
    expect(
      placePanel({
        ...placed,
        anchor: { ...button, left: 200 },
        align: 'end',
      }).left,
    ).toBe(100)
  })

  test('starts at the right edge from right to left', function startRight() {
    const anchor = { ...button, left: 200 }

    expect(placePanel({ ...placed, anchor, isRightToLeft: true }).left).toBe(
      100,
    )
  })

  test('never leaves the window', function stayInWindow() {
    const atRight = { ...button, left: 340 }
    const atLeft = { ...button, left: -40 }

    expect(placePanel({ ...placed, anchor: atRight }).left).toBe(182)
    expect(placePanel({ ...placed, anchor: atLeft }).left).toBe(8)
  })

  test('stays above a keyboard that covers its field', function clearKeys() {
    const covered = { ...button, top: 730 }
    const aboveKeyboard = { width: 390, height: 540 }
    const panel = { ...placed, anchor: covered, windowSize: aboveKeyboard }

    expect(pickPanelSide(panel)).toBe('top')
    expect(placePanel({ ...panel, side: 'top' })).toEqual({
      left: 100,
      top: 292,
      maxHeight: 524,
    })
  })

  test('gives a long list the room at its side', function shrinkList() {
    const long = { ...placed, panelSize: { width: 200, height: 900 } }

    expect(placePanel(long)).toEqual({ left: 100, top: 342, maxHeight: 450 })
    expect(placePanel({ ...long, side: 'top' })).toEqual({
      left: 100,
      top: 8,
      maxHeight: 286,
    })
  })

  test('covers the button before a list gets too short', function coverIt() {
    const low = { ...button, top: 80 }
    const cramped = { ...placed, anchor: low, side: 'top' as const }

    expect(placePanel(cramped)).toEqual({ left: 100, top: 8, maxHeight: 784 })
  })

  test('keeps a calendar whole within a low window', function keepWhole() {
    const calendar = {
      ...placed,
      canShrink: false,
      panelSize: { width: 296, height: 300 },
      windowSize: { width: 390, height: 360 },
      anchor: { ...button, top: 150 },
    }

    expect(placePanel(calendar).top).toBe(52)
  })

  test('lays the chosen row over the button', function coverRow() {
    expect(placePanel({ ...placed, coveredTop: 64 }).top).toBe(236)
    expect(placePanel({ ...placed, coveredTop: 500 }).top).toBe(8)
  })
})

describe('how wide a panel is', function describeWidth() {
  const widths = {
    anchorWidth: 200,
    windowWidth: 390,
    leastWidth: 0,
    mostWidth: 360,
    isAsWideAsAnchor: true,
  }

  test('a list is at least as wide as its field', function fitField() {
    expect(readPanelWidths(widths)).toEqual({ minWidth: 200, maxWidth: 360 })
    expect(readPanelWidths({ ...widths, leastWidth: 280 }).minWidth).toBe(280)
  })

  test('nothing is wider than a narrow window', function fitWindow() {
    const narrow = { ...widths, windowWidth: 320, anchorWidth: 330 }

    expect(readPanelWidths(narrow)).toEqual({ minWidth: 304, maxWidth: 304 })
  })
})

describe('a list that scrolls', function describeScroll() {
  const list = { rowHeight: 32, listHeight: 240, contentHeight: 960 }

  test('opens with the chosen row in the middle', function centerRow() {
    expect(readScrollToRow({ ...list, rowTop: 480 })).toBe(376)
  })

  test('stays at its ends for the first and last rows', function stopAtEnds() {
    expect(readScrollToRow({ ...list, rowTop: 32 })).toBe(0)
    expect(readScrollToRow({ ...list, rowTop: 928 })).toBe(720)
  })
})

test('a press on the next button of a bar finds that button', function next() {
  function createButton(name: string, left: number) {
    const frame = { left, right: left + 80, top: 20, bottom: 56 }

    return {
      name,
      node: {
        current: {
          getBoundingClientRect() {
            return frame
          },
        },
      },
    }
  }

  const bar = [createButton('Classes', 0), createButton('Studio', 90)]

  expect(findPressedButton(bar, { left: 100, top: 30 })?.name).toBe('Studio')
  expect(findPressedButton(bar, { left: 100, top: 70 })).toBeUndefined()
})

test('a panel closes when its button was scrolled away', function leave() {
  expect(isAnchorGone(button, phone)).toBe(false)
  expect(isAnchorGone({ ...button, top: -40 }, phone)).toBe(true)
  expect(isAnchorGone({ ...button, top: 801 }, phone)).toBe(true)
})
