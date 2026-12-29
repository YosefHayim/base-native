import { describe, expect, test } from 'vitest'

import { findTypedRow, readNextRow, readSidewaysStep } from './panel-keys'

const menu = { rowCount: 4, currentRow: 1, isRound: true }

describe('keys in a menu or a list', function describeKeys() {
  test('arrows walk, Home and End jump to the ends', function walk() {
    expect(readNextRow({ ...menu, key: 'ArrowDown' })).toBe(2)
    expect(readNextRow({ ...menu, key: 'ArrowUp' })).toBe(0)
    expect(readNextRow({ ...menu, key: 'Home' })).toBe(0)
    expect(readNextRow({ ...menu, key: 'End' })).toBe(3)
    expect(readNextRow({ ...menu, key: 'Enter' })).toBeNull()
  })

  test('the first arrow enters at the near end', function enter() {
    const untouched = { ...menu, currentRow: -1 }

    expect(readNextRow({ ...untouched, key: 'ArrowDown' })).toBe(0)
    expect(readNextRow({ ...untouched, key: 'ArrowUp' })).toBe(3)
  })

  test('a menu runs round and a list stops at its ends', function stop() {
    const last = { ...menu, currentRow: 3, key: 'ArrowDown' }
    const first = { ...menu, currentRow: 0, key: 'ArrowUp' }

    expect(readNextRow(last)).toBe(0)
    expect(readNextRow(first)).toBe(3)
    expect(readNextRow({ ...last, isRound: false })).toBe(3)
    expect(readNextRow({ ...first, isRound: false })).toBe(0)
  })

  test('an empty list has no row to go to', function empty() {
    expect(readNextRow({ ...menu, rowCount: 0, key: 'End' })).toBeNull()
  })

  test('sideways keys swap from right to left', function swap() {
    expect(readSidewaysStep('ArrowRight', false)).toBe('forward')
    expect(readSidewaysStep('ArrowLeft', false)).toBe('back')
    expect(readSidewaysStep('ArrowRight', true)).toBe('back')
    expect(readSidewaysStep('ArrowLeft', true)).toBe('forward')
    expect(readSidewaysStep('ArrowUp', true)).toBeNull()
  })
})

describe('typing a word', function describeTyping() {
  const rowWords = ['Apple', 'Apricot', 'Banana', 'Avocado']

  test('jumps to the row that starts with it', function jump() {
    expect(findTypedRow({ rowWords, typed: 'ba', currentRow: 0 })).toBe(2)
    expect(findTypedRow({ rowWords, typed: 'APR', currentRow: 0 })).toBe(1)
  })

  test('stays on a row that still fits', function stay() {
    expect(findTypedRow({ rowWords, typed: 'ap', currentRow: 1 })).toBe(1)
  })

  test('the same letter again walks through its rows', function walk() {
    expect(findTypedRow({ rowWords, typed: 'a', currentRow: 0 })).toBe(1)
    expect(findTypedRow({ rowWords, typed: 'aa', currentRow: 1 })).toBe(3)
    expect(findTypedRow({ rowWords, typed: 'aaa', currentRow: 3 })).toBe(0)
  })

  test('goes nowhere when nothing starts with it', function nowhere() {
    expect(findTypedRow({ rowWords, typed: 'x', currentRow: 0 })).toBeNull()
  })
})
