import { expect, test } from 'vitest'

import { followReport, movePosition, readLimit } from './audio-player-clock'
import {
  findChapter,
  formatPlayTime,
  moveByFinger,
  needsLowerRow,
  pickMostZoom,
  pickNextSpeed,
  pickWaveView,
  pickZoom,
  readTimeLeft,
  readWaveBars,
} from './audio-player-rules'

const hour = { seconds: 3600, width: 300 }

const chapters = [
  { id: 'arrival', title: 'Arrival', start: 5 },
  { id: 'harbour', title: 'The harbour', start: 60 },
  { id: 'night', title: 'Night', start: 180 },
]

test('a finger near the wave moves through the whole sound', () => {
  const zoom = pickZoom({ distance: 20, mostZoom: 32 })
  const position = moveByFinger({ ...hour, position: 0, moved: 150, zoom })

  expect(position).toBe(1800)
})

test('a finger pulled away moves in finer steps', () => {
  const near = pickZoom({ distance: 60, mostZoom: 32 })
  const far = pickZoom({ distance: 160, mostZoom: 32 })
  const nearMove = moveByFinger({ ...hour, position: 0, moved: 10, zoom: near })
  const farMove = moveByFinger({ ...hour, position: 0, moved: 10, zoom: far })

  expect(farMove).toBeLessThan(nearMove / 2)
  expect(pickZoom({ distance: 900, mostZoom: 32 })).toBe(32)
})

test('a long recording opens up further than a song', () => {
  const song = pickMostZoom({ seconds: 200, width: 300 })

  expect(pickMostZoom(hour)).toBeGreaterThan(song)
  expect(pickMostZoom({ seconds: 36_000, width: 300 })).toBe(32)
})

test('scrubbing never leaves the sound', () => {
  const start = { ...hour, position: 30, zoom: 1 }

  expect(moveByFinger({ ...start, moved: -100 })).toBe(0)
  expect(moveByFinger({ ...start, moved: 900 })).toBe(3600)
})

test('the opened wave keeps the place under the finger', () => {
  const view = pickWaveView({
    ...hour,
    position: 1800,
    headPlace: 75,
    zoom: 4,
  })

  expect(view.span).toBe(900)
  expect(view.start + (75 / 300) * view.span).toBe(1800)
})

test('the opened wave never shows time outside the sound', () => {
  const atStart = pickWaveView({
    ...hour,
    position: 10,
    headPlace: 200,
    zoom: 4,
  })
  const atEnd = pickWaveView({
    ...hour,
    position: 3590,
    headPlace: 20,
    zoom: 4,
  })

  expect(atStart.start).toBe(0)
  expect(atEnd.start + atEnd.span).toBe(3600)
})

test('a short loud sound is still seen in a long wave', () => {
  const levels = Array<number>(1000).fill(0.1)

  levels[503] = 0.9

  const bars = readWaveBars({
    levels,
    seconds: 1000,
    view: { start: 0, span: 1000 },
    barCount: 50,
  })

  expect(Math.max(...bars)).toBe(0.9)
})

test('bars between two levels lie between them', () => {
  const bars = readWaveBars({
    levels: [0, 1],
    seconds: 2,
    view: { start: 0, span: 1 },
    barCount: 4,
  })

  expect(bars).toEqual([0, 0.25, 0.5, 0.75])
})

test('the chapter is the last one that has begun', () => {
  expect(findChapter(chapters, 60)?.id).toBe('harbour')
  expect(findChapter(chapters, 179)?.id).toBe('harbour')
  expect(findChapter(chapters, 0)?.id).toBe('arrival')
  expect(findChapter([], 10)).toBeUndefined()
})

test('the fastest speed is followed by the slowest', () => {
  expect(pickNextSpeed([1, 1.5, 2], 1)).toBe(1.5)
  expect(pickNextSpeed([1, 1.5, 2], 2)).toBe(1)
})

test('the time left is the time a person waits', () => {
  expect(readTimeLeft({ seconds: 3600, position: 0, speed: 2 })).toBe(1800)
})

test('hours are written only when there are any', () => {
  expect(formatPlayTime(65)).toBe('1:05')
  expect(formatPlayTime(3725)).toBe('1:02:05')
})

test('a small difference to the sound is made up softly', () => {
  const next = followReport({ shown: 10, reported: 10.2, playing: true })

  expect(next).toBeGreaterThan(10)
  expect(next).toBeLessThan(10.2)
})

test('a jump and a paused sound are shown exactly', () => {
  expect(followReport({ shown: 10, reported: 42, playing: true })).toBe(42)
  expect(followReport({ shown: 10, reported: 10.2, playing: false })).toBe(10.2)
})

test('the side buttons get their own row when all of them do not fit', () => {
  const skips = { moveButtonCount: 2, sideWidth: 44 }

  expect(needsLowerRow({ ...skips, width: 335 })).toBe(false)
  expect(needsLowerRow({ ...skips, width: 255 })).toBe(true)
  expect(needsLowerRow({ ...skips, moveButtonCount: 4, width: 335 })).toBe(true)
  expect(needsLowerRow({ ...skips, sideWidth: 88, width: 335 })).toBe(true)
})

test('nothing moves down before the width is known', () => {
  const unmeasured = { width: 0, moveButtonCount: 2, sideWidth: 44 }

  expect(needsLowerRow(unmeasured)).toBe(false)
})

test('the screen waits for a sound that is loading', () => {
  const limit = readLimit({ reported: 30, seconds: 200, speed: 1 })
  const step = { shown: 31.9, passedMilliseconds: 500, speed: 1, limit }

  expect(movePosition(step)).toBe(32)
})
