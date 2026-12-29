import { expect, test } from 'vitest'

import { findChangedLines } from './changed-lines'

const oldSample = '<Button\n  label="Save"\n  size="sm"\n/>'

test('only the line of the changed setting is marked', function marksOneLine() {
  const newSample = '<Button\n  label="Save"\n  size="lg"\n/>'

  expect(findChangedLines(oldSample, newSample)).toEqual([2])
})

test('a setting that joins the code is marked, and the lines it moves are not', function marksTheNewLine() {
  const newSample = '<Button\n  disabled\n  label="Save"\n  size="sm"\n/>'

  expect(findChangedLines(oldSample, newSample)).toEqual([1])
})

test('nothing is marked when the code stays the same', function marksNothing() {
  expect(findChangedLines(oldSample, oldSample)).toEqual([])
})
