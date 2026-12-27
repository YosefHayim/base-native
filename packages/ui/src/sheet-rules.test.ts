import { expect, test } from 'vitest'

import {
  CLOSED_SHARE,
  pickBodyInset,
  pickContentShare,
  pickCoveredShare,
  pickDraggedShare,
  pickFieldScroll,
  pickHigherStop,
  pickLengthTowardEdge,
  pickLowerStop,
  pickLowestHeight,
  pickPressedStop,
  pickRaisedStop,
  pickReleasedStop,
  pickScreenEdge,
  pickShownInset,
  pickTallestHeight,
  readOpeningSpeed,
  readPlaceTowardEdge,
} from './sheet-rules'

const STOPS = [0.3, 0.6, 0.9]

test('the keyboard covers the part of the screen below its top edge', function measuresKeyboard() {
  expect(pickCoveredShare(800, 480)).toBeCloseTo(0.4)
  expect(pickCoveredShare(800, null)).toBe(0)
})

test('a screen that Android already made shorter is not covered a second time', function countsKeyboardOnce() {
  expect(pickCoveredShare(480, 480)).toBe(0)
  expect(pickCoveredShare(456, 480)).toBe(0)
})

test('a low sheet rises by the height of the keyboard, so it shows as much as before', function risesWithKeyboard() {
  expect(pickRaisedStop(0.3, 0.4)).toBeCloseTo(0.7)
  expect(pickLowestHeight(0.3, 0.4)).toBeCloseTo(0.3)
})

test('the keyboard never pushes the sheet above the screen', function staysOnScreen() {
  expect(pickRaisedStop(0.6, 0.45)).toBe(0.9)
  expect(pickRaisedStop(1, 0.45)).toBe(1)
})

test('a high sheet gets shorter, so its footer stays above the keyboard', function shrinksAboveKeyboard() {
  expect(pickLowestHeight(0.9, 0.4)).toBeCloseTo(0.5)
  expect(pickLowestHeight(0.9, 0.95)).toBe(0)
})

test('without a keyboard the sheet keeps its own heights', function keepsOwnHeights() {
  expect(pickRaisedStop(0.6, 0)).toBe(0.6)
  expect(pickLowestHeight(0.3, 0)).toBe(0.3)
})

test('a sheet as tall as its content leaves the top of the screen free, also above the keyboard', function leavesTopFree() {
  expect(pickTallestHeight(0)).toBeCloseTo(0.9)
  expect(pickTallestHeight(0.4)).toBeCloseTo(0.5)
  expect(pickTallestHeight(0.95)).toBe(0)
})

test('the room for the home indicator goes away while the keyboard is up', function dropsInset() {
  expect(pickShownInset(34, false)).toBe(34)
  expect(pickShownInset(34, true)).toBe(0)
})

test('the content only makes room for the home indicator when there is no footer', function insetsOnce() {
  expect(pickBodyInset({ shownInset: 34, hasFooter: false })).toBe(34)
  expect(pickBodyInset({ shownInset: 34, hasFooter: true })).toBe(0)
})

test('a field below the visible part scrolls into view, with room under it', function revealsField() {
  const nextScroll = pickFieldScroll({
    fieldTop: 400,
    fieldHeight: 44,
    bodyHeight: 200,
    scrolledBy: 0,
  })

  expect(nextScroll).toBe(260)
})

test('a field that is already visible does not move the content', function leavesVisibleField() {
  const nextScroll = pickFieldScroll({
    fieldTop: 100,
    fieldHeight: 44,
    bodyHeight: 200,
    scrolledBy: 50,
  })

  expect(nextScroll).toBe(50)
})

test('a field taller than the visible part shows its top', function showsFieldTop() {
  const nextScroll = pickFieldScroll({
    fieldTop: 100,
    fieldHeight: 400,
    bodyHeight: 200,
    scrolledBy: 0,
  })

  expect(nextScroll).toBe(100)
})

test('the focused field stays above the keyboard at every stop', function keepsFieldAboveKeyboard() {
  const screenHeight = 844
  const keyboardTop = 508
  const headerHeight = 80
  const footerHeight = 70
  const lastField = { fieldTop: 900, fieldHeight: 44 }
  const coveredShare = pickCoveredShare(screenHeight, keyboardTop)

  for (const stop of STOPS) {
    const sheetTop = screenHeight * (1 - pickRaisedStop(stop, coveredShare))
    const bodyTop = sheetTop + headerHeight
    const bodyHeight = keyboardTop - footerHeight - bodyTop
    const scrolledBy = pickFieldScroll({
      ...lastField,
      bodyHeight,
      scrolledBy: 0,
    })
    const fieldTop = bodyTop + lastField.fieldTop - scrolledBy

    expect(fieldTop).toBeGreaterThanOrEqual(bodyTop)
    expect(fieldTop + lastField.fieldHeight).toBeLessThanOrEqual(
      keyboardTop - footerHeight,
    )
  }
})

test('a sheet the keyboard lifted above its stops does not jump when it is dragged', function dragsLiftedSheet() {
  const draggedShare = pickDraggedShare({
    startShare: 0.8,
    draggedAway: 50,
    screenLength: 1000,
    highestStop: 0.4,
  })

  expect(draggedShare).toBeCloseTo(0.75)
})

test('a slow release rests at the nearest stop', function restsNearby() {
  const nextStop = pickReleasedStop({
    share: 0.7,
    openingSpeed: 100,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick up goes to the next stop, even when another is nearer', function flicksUp() {
  const nextStop = pickReleasedStop({
    share: 0.32,
    openingSpeed: 900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick down goes one stop down and does not close', function flicksDown() {
  const nextStop = pickReleasedStop({
    share: 0.85,
    openingSpeed: -900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick down from the lowest stop closes the sheet', function flicksClosed() {
  const nextStop = pickReleasedStop({
    share: 0.28,
    openingSpeed: -900,
    stops: STOPS,
  })

  expect(nextStop).toBe(CLOSED_SHARE)
})

test('a slow drag closes the sheet once it is nearer to closed than to its lowest stop', function closesSlowly() {
  const justUnderTheStop = pickReleasedStop({
    share: 0.2,
    openingSpeed: 0,
    stops: STOPS,
  })
  const nearlyClosed = pickReleasedStop({
    share: 0.1,
    openingSpeed: 0,
    stops: STOPS,
  })

  expect(justUnderTheStop).toBe(0.3)
  expect(nearlyClosed).toBe(CLOSED_SHARE)
})

test('a flick up at the highest stop stays there', function staysAtTheTop() {
  const nextStop = pickReleasedStop({
    share: 0.9,
    openingSpeed: 900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.9)
})

test('the sheet follows the finger and never goes above its highest stop', function followsFinger() {
  const draggedDown = pickDraggedShare({
    startShare: 0.6,
    draggedAway: 100,
    screenLength: 1000,
    highestStop: 0.9,
  })
  const draggedTooHigh = pickDraggedShare({
    startShare: 0.6,
    draggedAway: -500,
    screenLength: 1000,
    highestStop: 0.9,
  })
  const draggedTooLow = pickDraggedShare({
    startShare: 0.6,
    draggedAway: 800,
    screenLength: 1000,
    highestStop: 0.9,
  })

  expect(draggedDown).toBeCloseTo(0.5)
  expect(draggedTooHigh).toBe(0.9)
  expect(draggedTooLow).toBe(CLOSED_SHARE)
})

test('a finger that opens the sheet has a speed in pixels a second', function readsSpeed() {
  const openingSpeed = readOpeningSpeed(
    [
      { place: 500, milliseconds: 1000 },
      { place: 440, milliseconds: 1050 },
    ],
    1050,
  )

  expect(openingSpeed).toBe(1200)
})

test('a finger that stops before it lets go is not a flick', function forgetsOldSpeed() {
  const openingSpeed = readOpeningSpeed(
    [
      { place: 500, milliseconds: 1000 },
      { place: 440, milliseconds: 1050 },
    ],
    1400,
  )

  expect(openingSpeed).toBe(0)
})

test('the arrow keys move one stop and stay on the last one', function movesByKeys() {
  expect(pickHigherStop(0.3, STOPS)).toBe(0.6)
  expect(pickHigherStop(0.9, STOPS)).toBe(0.9)
  expect(pickLowerStop(0.9, STOPS)).toBe(0.6)
  expect(pickLowerStop(0.3, STOPS)).toBe(0.3)
})

test('a press on the handle goes one stop up, and from the top back to the lowest', function movesByPress() {
  expect(pickPressedStop(0.3, STOPS)).toBe(0.6)
  expect(pickPressedStop(0.9, STOPS)).toBe(0.3)
})

test('stops may be written in any order', function acceptsAnyOrder() {
  const nextStop = pickReleasedStop({
    share: 0.35,
    openingSpeed: 900,
    stops: [0.9, 0.3, 0.6],
  })

  expect(nextStop).toBe(0.6)
})

test('a sheet on any side closes when it is dragged toward its own edge', function closesTowardItsEdge() {
  const start = { pageX: 200, pageY: 200 }
  const upAndLeft = { pageX: 150, pageY: 120 }
  const downAndRight = { pageX: 250, pageY: 280 }

  function measureDraggedAway(
    edge: 'top' | 'right' | 'bottom' | 'left',
    end: typeof start,
  ) {
    return readPlaceTowardEdge(edge, end) - readPlaceTowardEdge(edge, start)
  }

  expect(measureDraggedAway('top', upAndLeft)).toBe(80)
  expect(measureDraggedAway('left', upAndLeft)).toBe(50)
  expect(measureDraggedAway('bottom', downAndRight)).toBe(80)
  expect(measureDraggedAway('right', downAndRight)).toBe(50)
})

test('a side sheet is measured by the width of the screen, the others by its height', function measuresAlongItsWay() {
  const screen = { width: 390, height: 844 }

  expect(pickLengthTowardEdge('left', screen)).toBe(390)
  expect(pickLengthTowardEdge('right', screen)).toBe(390)
  expect(pickLengthTowardEdge('top', screen)).toBe(844)
  expect(pickLengthTowardEdge('bottom', screen)).toBe(844)
})

test('a sheet without stops takes the share its content needs, also before the screen is measured', function measuresContent() {
  expect(pickContentShare(211, 844)).toBe(0.25)
  expect(pickContentShare(0, 0)).toBe(CLOSED_SHARE)
})

test('in a right-to-left app left and right change places, top and bottom stay', function mirrorsSides() {
  expect(pickScreenEdge('left', true)).toBe('right')
  expect(pickScreenEdge('right', true)).toBe('left')
  expect(pickScreenEdge('bottom', true)).toBe('bottom')
  expect(pickScreenEdge('top', true)).toBe('top')
  expect(pickScreenEdge('left', false)).toBe('left')
})
