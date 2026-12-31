import { expect, test } from 'vitest'

import {
  keepLargerSize,
  pickArrivalMilliseconds,
  pickPixelSize,
  placePicture,
} from './picture-rules'

const MIDDLE = { x: 0.5, y: 0.5 }

test('a sharp screen asks for more pixels, and boxes of about one size share a file', function asksForPixels() {
  const plainScreen = { pixelDensity: 1, zoom: 1 }
  const sharpScreen = { pixelDensity: 3, zoom: 1 }

  expect(
    pickPixelSize({ box: { width: 300, height: 200 }, ...plainScreen }),
  ).toEqual({ width: 320, height: 213 })

  expect(
    pickPixelSize({ box: { width: 300, height: 200 }, ...sharpScreen }),
  ).toEqual({ width: 1080, height: 720 })

  const slightlyWider = pickPixelSize({
    box: { width: 330, height: 220 },
    ...sharpScreen,
  })

  expect(slightlyWider).toEqual({ width: 1080, height: 720 })
})

test('a closer picture asks for the pixels it needs', function asksForZoom() {
  const closer = pickPixelSize({
    box: { width: 300, height: 300 },
    pixelDensity: 1,
    zoom: 2,
  })

  expect(closer).toEqual({ width: 640, height: 640 })
})

test('no box asks for a file that is larger than useful', function staysUseful() {
  const wall = pickPixelSize({
    box: { width: 1600, height: 900 },
    pixelDensity: 4,
    zoom: 1,
  })

  expect(wall).toEqual({ width: 2560, height: 1440 })

  // Four times as dense would need 640.
  const verySharpPhone = pickPixelSize({
    box: { width: 160, height: 160 },
    pixelDensity: 4,
    zoom: 1,
  })

  expect(verySharpPhone).toEqual({ width: 480, height: 480 })
})

test('a box that gets smaller keeps the sharper picture', function keepsSharper() {
  const large = { width: 1080, height: 720 }
  const small = { width: 480, height: 320 }

  expect(keepLargerSize(null, small)).toEqual(small)
  expect(keepLargerSize(small, large)).toEqual(large)
  expect(keepLargerSize(large, small)).toEqual(large)
})

test('the point in focus stays in sight when a wide picture fills a tall box', function keepsFocus() {
  const walkerAtTheRight = { x: 0.7, y: 0.5 }

  const place = placePicture({
    picture: { width: 300, height: 100 },
    box: { width: 100, height: 100 },
    fit: 'cover',
    focus: walkerAtTheRight,
    zoom: 1,
  })

  // The walker is 210 along the picture, and 160 of it are hidden.
  expect(place).toEqual({ width: 300, height: 100, left: -160, top: 0 })
})

test('a point at the very edge never pulls the picture off its box', function staysCovered() {
  const place = placePicture({
    picture: { width: 300, height: 100 },
    box: { width: 100, height: 100 },
    fit: 'cover',
    focus: { x: 1, y: 0 },
    zoom: 2,
  })

  expect(place).toEqual({ width: 600, height: 200, left: -500, top: 0 })
})

test('a picture that has to fit whole stands in the middle', function fitsWhole() {
  const place = placePicture({
    picture: { width: 300, height: 100 },
    box: { width: 150, height: 150 },
    fit: 'contain',
    focus: MIDDLE,
    zoom: 1,
  })

  expect(place).toEqual({ width: 150, height: 50, left: 0, top: 50 })
})

test('a picture that is there already appears at once', function appearsAtOnce() {
  expect(pickArrivalMilliseconds(20)).toBe(0)
  expect(pickArrivalMilliseconds(400)).toBeGreaterThan(200)
})
