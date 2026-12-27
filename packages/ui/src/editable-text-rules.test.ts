import { describe, expect, test } from 'vitest'

import { readTextToSave } from './editable-text-rules'

const title = {
  savedText: 'Kitchen remodel',
  multiline: false,
  required: true,
}

describe('leaving a text that was changed', function describeLeaving() {
  test('saves the new words without the spaces around them', function saveWords() {
    expect(readTextToSave({ ...title, typedText: ' Bathroom ' })).toBe(
      'Bathroom',
    )
  })

  test('saves nothing when the words are the same', function saveNothing() {
    expect(readTextToSave({ ...title, typedText: 'Kitchen remodel ' })).toBe(
      null,
    )
  })

  test('brings a required text back when it was emptied', function keepRequired() {
    expect(readTextToSave({ ...title, typedText: '  ' })).toBeNull()
  })

  test('may empty a text that is not required', function emptyText() {
    const note = { ...title, required: false }

    expect(readTextToSave({ ...note, typedText: '  ' })).toBe('')
  })

  test('puts pasted lines on one line, unless it has several', function joinPasted() {
    const typedText = 'Kitchen\n\n  and bath'

    expect(readTextToSave({ ...title, typedText })).toBe('Kitchen and bath')
    expect(readTextToSave({ ...title, multiline: true, typedText })).toBe(
      typedText,
    )
  })

  test('drops empty lines at the end of several lines', function dropEnd() {
    const note = { ...title, multiline: true }

    expect(readTextToSave({ ...note, typedText: 'Call Ivo\n\n' })).toBe(
      'Call Ivo',
    )
  })
})
