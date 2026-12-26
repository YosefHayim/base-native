import { expect, test } from 'vitest'

import {
  CLOSED_SHARE,
  pickBodyInset,
  pickCoveredShare,
  pickDraggedShare,
  pickFieldScroll,
  pickHigherStop,
  pickLowerStop,
  pickLowestHeight,
  pickPressedStop,
  pickRaisedStop,
  pickReleasedStop,
  pickShownInset,
  readUpwardSpeed,
} from './bottom-sheet'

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

test('the room for the home indicator goes away while the keyboard is up', function dropsInset() {
  expect(pickShownInset(34, false)).toBe(34)
  expect(pickShownInset(34, true)).toBe(0)
})

test('the content only makes room for the home indicator when there is no footer', function insetsOnce() {
  expect(pickBodyInset(34, undefined)).toBe(34)
  expect(pickBodyInset(34, 'Book a table')).toBe(0)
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

test('a sheet the keyboard lifted above its stops does not jump when it is dragged', function dragsLiftedSheet() {
  const draggedShare = pickDraggedShare({
    startShare: 0.8,
    draggedDown: 50,
    screenHeight: 1000,
    highestStop: 0.4,
  })

  expect(draggedShare).toBeCloseTo(0.75)
})

test('a slow release rests at the nearest stop', function restsNearby() {
  const nextStop = pickReleasedStop({
    share: 0.7,
    upwardSpeed: 100,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick up goes to the next stop, even when another is nearer', function flicksUp() {
  const nextStop = pickReleasedStop({
    share: 0.32,
    upwardSpeed: 900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick down goes one stop down and does not close', function flicksDown() {
  const nextStop = pickReleasedStop({
    share: 0.85,
    upwardSpeed: -900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.6)
})

test('a fast flick down from the lowest stop closes the sheet', function flicksClosed() {
  const nextStop = pickReleasedStop({
    share: 0.28,
    upwardSpeed: -900,
    stops: STOPS,
  })

  expect(nextStop).toBe(CLOSED_SHARE)
})

test('a slow drag closes the sheet once it is nearer to closed than to its lowest stop', function closesSlowly() {
  const justUnderTheStop = pickReleasedStop({
    share: 0.2,
    upwardSpeed: 0,
    stops: STOPS,
  })
  const nearlyClosed = pickReleasedStop({
    share: 0.1,
    upwardSpeed: 0,
    stops: STOPS,
  })

  expect(justUnderTheStop).toBe(0.3)
  expect(nearlyClosed).toBe(CLOSED_SHARE)
})

test('a flick up at the highest stop stays there', function staysAtTheTop() {
  const nextStop = pickReleasedStop({
    share: 0.9,
    upwardSpeed: 900,
    stops: STOPS,
  })

  expect(nextStop).toBe(0.9)
})

test('the sheet follows the finger and never goes above its highest stop', function followsFinger() {
  const draggedDown = pickDraggedShare({
    startShare: 0.6,
    draggedDown: 100,
    screenHeight: 1000,
    highestStop: 0.9,
  })
  const draggedTooHigh = pickDraggedShare({
    startShare: 0.6,
    draggedDown: -500,
    screenHeight: 1000,
    highestStop: 0.9,
  })
  const draggedTooLow = pickDraggedShare({
    startShare: 0.6,
    draggedDown: 800,
    screenHeight: 1000,
    highestStop: 0.9,
  })

  expect(draggedDown).toBeCloseTo(0.5)
  expect(draggedTooHigh).toBe(0.9)
  expect(draggedTooLow).toBe(CLOSED_SHARE)
})

test('a finger moving up has an upward speed in pixels a second', function readsSpeed() {
  const upwardSpeed = readUpwardSpeed(
    [
      { pageY: 500, milliseconds: 1000 },
      { pageY: 440, milliseconds: 1050 },
    ],
    1050,
  )

  expect(upwardSpeed).toBe(1200)
})

test('a finger that stops before it lets go is not a flick', function forgetsOldSpeed() {
  const upwardSpeed = readUpwardSpeed(
    [
      { pageY: 500, milliseconds: 1000 },
      { pageY: 440, milliseconds: 1050 },
    ],
    1400,
  )

  expect(upwardSpeed).toBe(0)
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
    upwardSpeed: 900,
    stops: [0.9, 0.3, 0.6],
  })

  expect(nextStop).toBe(0.6)
})
