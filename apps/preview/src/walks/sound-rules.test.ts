import { expect, test } from 'vitest'

import { writeSoundFile } from './sound-file'
import {
  cutNote,
  isWholeNote,
  readLiveLevel,
  readLoudness,
} from './sound-rules'

const note = {
  id: 'note',
  kind: 'voice',
  name: 'voice-note.webm',
  ending: 'webm',
  byteCount: 4000,
  address: 'blob:note',
  levels: [0.1, 0.2, 0.3, 0.4],
  seconds: 8,
} as const

test('a cut note keeps the wave and the length of the part that is left', () => {
  const cut = cutNote(
    { ...note, levels: [...note.levels] },
    { start: 2, end: 6 },
  )

  expect(cut.levels).toEqual([0.2, 0.3])
  expect(cut.seconds).toBe(4)
  expect(cut.startsAt).toBe(2)
})

test('a note is only whole when nothing was cut from either end', () => {
  const wholeNote = { ...note, levels: [...note.levels] }

  expect(isWholeNote(wholeNote, { start: 0, end: 8 })).toBe(true)
  expect(isWholeNote(wholeNote, { start: 0.5, end: 8 })).toBe(false)
  expect(isWholeNote(wholeNote, { start: 0, end: 7.5 })).toBe(false)
})

test('a sound file says how long it is and never gets louder than loud', () => {
  const file = new DataView(
    writeSoundFile(new Float32Array([0, 1, -3]), 24_000),
  )

  expect(file.byteLength).toBe(50)
  expect(file.getUint32(24, true)).toBe(24_000)
  expect(file.getUint32(40, true)).toBe(6)
  expect(file.getInt16(46, true)).toBe(32_767)
  expect(file.getInt16(48, true)).toBe(-32_767)
})

test('the wave is quiet where nobody spoke and full where it was loudest', () => {
  const samples = new Float32Array(6000)

  samples.fill(0.4, 3000)

  const levels = readLoudness(samples)

  expect(levels).toHaveLength(60)
  expect(levels[10]).toBe(0)
  expect(levels[50]).toBeCloseTo(1)
})

test('an almost silent recording stays almost flat', () => {
  const samples = new Float32Array(6000).fill(0.001)

  expect(Math.max(...readLoudness(samples))).toBeLessThan(0.1)
})

test('a sound without samples has no wave', () => {
  expect(readLoudness(new Float32Array(0))).toEqual([])
})

test('the live level stays between 0 and 1', () => {
  expect(readLiveLevel(new Float32Array(100))).toBe(0)
  expect(readLiveLevel(new Float32Array(100).fill(0.9))).toBe(1)
})
