import { describe, expect, test } from 'vitest'

import {
  createWidestView,
  isSameCrop,
  keepOnPhoto,
  mixViews,
  moveView,
  readCropOfView,
  readCropRatio,
  readFineTurn,
  readViewOfCrop,
  readZoom,
  stretchPastEdge,
  turnView,
  zoomFromMiddle,
  zoomView,
} from './image-cropper-crop'

const squareOnWide = { photoRatio: 3 / 2, frameRatio: 1, maxZoom: 4 }
const widest = createWidestView(squareOnWide)

function startsWithTheMiddle() {
  expect(readCropOfView(widest, squareOnWide)).toEqual({
    x: 0.16667,
    y: 0,
    width: 0.66667,
    height: 1,
    turn: 0,
  })
}

function followsTheFinger() {
  const closer = zoomFromMiddle(widest, 2, squareOnWide)
  const move = { acrossFrames: 0.2, downFrames: -0.1 }
  const moved = moveView(closer, move, squareOnWide)
  const before = readCropOfView(closer, squareOnWide)
  const after = readCropOfView(moved, squareOnWide)

  expect(after.x).toBeCloseTo(before.x - before.width * 0.2, 4)
  expect(after.y).toBeCloseTo(before.y + before.height * 0.1, 4)
}

function staysOnThePhoto() {
  const pulled = moveView(
    widest,
    { acrossFrames: 5, downFrames: 5 },
    squareOnWide,
  )
  const crop = readCropOfView(keepOnPhoto(pulled, squareOnWide), squareOnWide)

  expect(crop.x).toBe(0)
  expect(crop.y).toBe(0)
}

function staysOnThePhotoWhileTurned() {
  const shapes = { photoRatio: 1, frameRatio: 1, maxZoom: 4 }
  const straight = createWidestView(shapes)
  const turned = turnView(straight, 45, shapes)

  expect(turned.frameWidth).toBeCloseTo(Math.SQRT1_2, 5)
  expect(readCropOfView(turned, shapes).width).toBeCloseTo(0.5, 4)
}

function stretchesLessThanTheFinger() {
  const pulled = moveView(
    widest,
    { acrossFrames: 0, downFrames: 1 },
    squareOnWide,
  )
  const stretched = stretchPastEdge(pulled, squareOnWide)

  expect(stretched.centerY).toBeLessThan(0)
  expect(stretched.centerY).toBeGreaterThan(-0.16)
}

function keepsTheSpotUnderTheFingers() {
  const start = zoomFromMiddle(widest, 1.5, squareOnWide)
  const focus = { acrossFrames: 0.3, downFrames: -0.2 }
  const closer = zoomView(start, { zoom: 3, focus }, squareOnWide)

  function readSpot(view: typeof start) {
    return {
      across: view.centerX + focus.acrossFrames * view.frameWidth,
      down: view.centerY + focus.downFrames * view.frameWidth,
    }
  }

  expect(readSpot(closer).across).toBeCloseTo(readSpot(start).across, 5)
  expect(readSpot(closer).down).toBeCloseTo(readSpot(start).down, 5)
}

function neverComesCloserThanAllowed() {
  const focus = { acrossFrames: 0.2, downFrames: 0 }
  const closest = zoomView(widest, { zoom: 99, focus }, squareOnWide)

  expect(readZoom(closest, squareOnWide)).toBeCloseTo(4, 5)
}

function comesBackAfterFourQuarters() {
  const closer = zoomFromMiddle(widest, 2, squareOnWide)
  let turned = moveView(
    closer,
    { acrossFrames: 0.3, downFrames: 0.1 },
    squareOnWide,
  )
  const start = readCropOfView(turned, squareOnWide)

  for (const quarter of ['right', 'down', 'left', 'up']) {
    turned = turnView(turned, turned.turn + 90, squareOnWide)
    expect(Math.abs(turned.turn), quarter).toBeLessThanOrEqual(180)
  }

  expect(isSameCrop(readCropOfView(turned, squareOnWide), start)).toBe(true)
}

function showsTheSameCropAgain() {
  const crop = { x: 0.32, y: 0.28, width: 0.24, height: 0.36, turn: 90 }
  const shapes = { ...squareOnWide, frameRatio: readCropRatio(crop, 3 / 2) }
  const view = readViewOfCrop(crop, shapes)

  expect(isSameCrop(readCropOfView(view, shapes), crop)).toBe(true)
}

function readsTheRulerBesideTheQuarters() {
  expect(readFineTurn(87.5)).toBe(-2.5)
  expect(readFineTurn(-180 + 12)).toBe(12)
}

function turnsTheShortWay() {
  const from = turnView(widest, 180, squareOnWide)
  const to = turnView(from, 270, squareOnWide)
  const middle = mixViews({ from, to, share: 0.5 }, squareOnWide)

  expect(middle.turn).toBe(225)
}

function hasPhotoEverywhereInTheMiddleOfATurn() {
  const to = turnView(widest, 90, squareOnWide)
  const middle = mixViews({ from: widest, to, share: 0.5 }, squareOnWide)

  expect(readZoom(middle, squareOnWide)).toBeGreaterThanOrEqual(1)
}

describe('image cropper', function describeImageCropper() {
  test('starts with as much of the middle as fits', startsWithTheMiddle)
  test('moves the crop against the finger', followsTheFinger)
  test('never leaves the frame empty', staysOnThePhoto)
  test('comes closer to fill a turned frame', staysOnThePhotoWhileTurned)
  test('stretches less than the finger', stretchesLessThanTheFinger)
  test('zooms around the fingers', keepsTheSpotUnderTheFingers)
  test('stops at the closest zoom', neverComesCloserThanAllowed)
  test('is the same after four quarter turns', comesBackAfterFourQuarters)
  test('shows a saved crop again', showsTheSameCropAgain)
  test(
    'reads the fine turn apart from quarters',
    readsTheRulerBesideTheQuarters,
  )
  test('turns the short way', turnsTheShortWay)
  test('has no gap during a quarter turn', hasPhotoEverywhereInTheMiddleOfATurn)
})
