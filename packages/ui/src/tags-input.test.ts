import { describe, expect, test } from 'vitest'

import { addTypedTags, isBackspaceHeld } from './tags-input'

const NO_LIMIT = Number.POSITIVE_INFINITY

function makesOneTagPerPastedWord() {
  const added = addTypedTags({
    tags: ['linen'],
    typedText: 'cotton, wool,  silk ',
    maxTags: NO_LIMIT,
  })

  expect(added.tags).toEqual(['linen', 'cotton', 'wool', 'silk'])
  expect(added.leftoverText).toBe('')
}

function keepsTheSpacesInsideATag() {
  const added = addTypedTags({
    tags: [],
    typedText: ' New York ',
    maxTags: NO_LIMIT,
  })

  expect(added.tags).toEqual(['New York'])
}

function makesNoTagFromNothing() {
  const added = addTypedTags({
    tags: ['linen'],
    typedText: ' , ,',
    maxTags: NO_LIMIT,
  })

  expect(added.tags).toEqual(['linen'])
}

function keepsADoubleOut() {
  const added = addTypedTags({
    tags: ['Linen'],
    typedText: 'linen',
    maxTags: NO_LIMIT,
  })

  expect(added.tags).toEqual(['Linen'])
  expect(added.doubledTag).toBe('Linen')
}

function keepsADoubleInsideOnePasteOut() {
  const added = addTypedTags({
    tags: [],
    typedText: 'wool, silk, wool',
    maxTags: NO_LIMIT,
  })

  expect(added.tags).toEqual(['wool', 'silk'])
  expect(added.doubledTag).toBe('wool')
}

function leavesWhatDoesNotFitInTheField() {
  const added = addTypedTags({
    tags: ['linen', 'cotton'],
    typedText: 'wool, silk, felt',
    maxTags: 3,
  })

  expect(added.tags).toEqual(['linen', 'cotton', 'wool'])
  expect(added.leftoverText).toBe('silk, felt')
  expect(added.isOverLimit).toBe(true)
}

function isNotOverTheLimitWhenExactlyFull() {
  const added = addTypedTags({
    tags: ['linen', 'cotton'],
    typedText: 'wool',
    maxTags: 3,
  })

  expect(added.isOverLimit).toBe(false)
}

describe('adding tags', function describeAddingTags() {
  test('makes one tag for each pasted word', makesOneTagPerPastedWord)
  test('keeps the spaces inside a tag', keepsTheSpacesInsideATag)
  test('makes no tag from spaces and commas', makesNoTagFromNothing)
  test('keeps a double out, in capitals or not', keepsADoubleOut)
  test('keeps a double inside one paste out', keepsADoubleInsideOnePasteOut)
  test(
    'leaves the words that do not fit in the field',
    leavesWhatDoesNotFitInTheField,
  )
  test(
    'does not complain when the last free place is used',
    isNotOverTheLimitWhenExactlyFull,
  )
})

function hearsAHeldKeyOnAComputer() {
  const heldKey = { isRepeated: true, millisecondsSinceLast: 500 }
  const quickSecondPress = { isRepeated: false, millisecondsSinceLast: 80 }

  expect(isBackspaceHeld({ ...heldKey, isOnPhone: false })).toBe(true)
  expect(isBackspaceHeld({ ...quickSecondPress, isOnPhone: false })).toBe(false)
}

function hearsAHeldKeyOnAPhone() {
  const phoneKey = { isRepeated: false, isOnPhone: true }

  expect(isBackspaceHeld({ ...phoneKey, millisecondsSinceLast: 100 })).toBe(
    true,
  )
  expect(isBackspaceHeld({ ...phoneKey, millisecondsSinceLast: 600 })).toBe(
    false,
  )
}

describe('holding Backspace', function describeHoldingBackspace() {
  test('a computer says that a key is held', hearsAHeldKeyOnAComputer)
  test('a phone only sends the key again very quickly', hearsAHeldKeyOnAPhone)
})
