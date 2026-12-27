import { expect, test } from 'vitest'

import {
  fitRange,
  isCutToFit,
  listFrameTimes,
  moveHandle,
  pickGrabbedPart,
  pickPlayStart,
  readFineness,
  writeTime,
} from './video-trimmer-rules'

const LIMITS = { duration: 30, frameRate: 30, minLength: 2, maxLength: 15 }
const RANGE = { start: 5, end: 12 }

test('a handle always stands on a frame', function standsOnFrame() {
  const moved = moveHandle(
    { range: RANGE, handle: 'start', seconds: 6.51 },
    { ...LIMITS, frameRate: 10 },
  )

  expect(moved.range).toEqual({ start: 6.5, end: 12 })
})

test('the chosen part never gets shorter than the shortest length', function keepsShortest() {
  const fromStart = moveHandle(
    { range: RANGE, handle: 'start', seconds: 11.5 },
    LIMITS,
  )
  const fromEnd = moveHandle(
    { range: RANGE, handle: 'end', seconds: 1 },
    LIMITS,
  )

  expect(fromStart).toEqual({ range: { start: 10, end: 12 }, stop: 'shortest' })
  expect(fromEnd).toEqual({ range: { start: 5, end: 7 }, stop: 'shortest' })
})

test('at the longest length a handle takes the other one along', function slidesAlong() {
  const fromEnd = moveHandle(
    { range: RANGE, handle: 'end', seconds: 24 },
    LIMITS,
  )
  const fromStart = moveHandle(
    { range: { start: 14, end: 28 }, handle: 'start', seconds: 3 },
    LIMITS,
  )

  expect(fromEnd).toEqual({ range: { start: 9, end: 24 }, stop: 'longest' })
  expect(fromStart).toEqual({ range: { start: 3, end: 18 }, stop: 'longest' })
})

test('no handle leaves the video', function staysInVideo() {
  const pastTheEnd = moveHandle(
    { range: { start: 20, end: 28 }, handle: 'end', seconds: 99 },
    LIMITS,
  )
  const beforeTheStart = moveHandle(
    { range: RANGE, handle: 'start', seconds: -4 },
    LIMITS,
  )

  expect(pastTheEnd).toEqual({ range: { start: 20, end: 30 }, stop: null })
  expect(beforeTheStart.range.start).toBe(0)
})

test('a range from the app is made to fit the video and its limits', function fitsRange() {
  expect(fitRange({ start: 0, end: 30 }, LIMITS)).toEqual({ start: 0, end: 15 })
  expect(fitRange({ start: 29, end: 60 }, LIMITS)).toEqual({
    start: 28,
    end: 30,
  })
})

test('only a cut of a frame or more is told to the app', function tellsCuts() {
  const given = { start: 0, end: 10.01 }

  expect(isCutToFit(given, { start: 0, end: 10 }, 30)).toBe(false)
  expect(isCutToFit(given, { start: 0, end: 8 }, 30)).toBe(true)
  expect(isCutToFit(given, { start: 1, end: 10 }, 30)).toBe(true)
})

test('nothing is chosen before the length of the video is known', function choosesNothing() {
  const unknownVideo = { ...LIMITS, duration: 0 }

  expect(fitRange({ start: 3, end: 9 }, unknownVideo)).toEqual({
    start: 0,
    end: 0,
  })
})

test('a video that is shorter than the shortest length is chosen whole', function choosesWhole() {
  const shortVideo = { ...LIMITS, duration: 1 }

  expect(fitRange({ start: 0.4, end: 0.6 }, shortVideo)).toEqual({
    start: 0,
    end: 1,
  })
})

test('play begins at the playhead, or at the start of the chosen part', function beginsInside() {
  expect(pickPlayStart(8, RANGE, 30)).toBe(8)
  expect(pickPlayStart(12, RANGE, 30)).toBe(5)
  expect(pickPlayStart(1, RANGE, 30)).toBe(5)
})

test('a finger away from the film moves the handle in smaller steps', function movesFinely() {
  expect(readFineness(0)).toBe(1)
  expect(readFineness(60)).toBe(0.5)
  expect(readFineness(400)).toBe(0.1)
})

test('of two handles close together the nearer one is taken', function takesNearer() {
  const places = { start: 100, end: 120 }

  expect(pickGrabbedPart({ ...places, finger: 104 })).toBe('start')
  expect(pickGrabbedPart({ ...places, finger: 118 })).toBe('end')
  expect(pickGrabbedPart({ ...places, finger: 200 })).toBe('playhead')
})

test('the film shows the middle of each stretch', function showsMiddles() {
  expect(listFrameTimes(30, 3)).toEqual([5, 15, 25])
})

test('times are written to the hundredth', function writesTimes() {
  expect(writeTime(4.4)).toBe('0:04.40')
  expect(writeTime(59.999)).toBe('1:00.00')
  expect(writeTime(75.0333)).toBe('1:15.03')
})
