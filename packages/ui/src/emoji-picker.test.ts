import { describe, expect, it } from 'vitest'

import {
  applySkinTone,
  layoutRows,
  movePlace,
  readEntries,
  rememberEmoji,
  removeSkinTone,
  searchEmoji,
} from './emoji-picker-grid'

const sections = [
  { id: 'first', title: 'First', entries: readEntries('a a|b b|c c|d d') },
  { id: 'second', title: 'Second', entries: readEntries('e e|f f|g g') },
]
const rows = layoutRows(sections, 3)

describe('emoji picker', () => {
  it('gives a skin tone to hands only', () => {
    expect(applySkinTone('👍', 'dark')).toBe('👍🏿')
    expect(applySkinTone('✌️', 'light')).toBe('✌🏻')
    expect(applySkinTone('🍕', 'dark')).toBe('🍕')
  })

  it('knows a toned hand as the same emoji', () => {
    expect(removeSkinTone('✌🏻')).toBe('✌️')
  })

  it('lists the newest choice first and only once', () => {
    expect(rememberEmoji(['a', 'b'], 'b')).toEqual(['b', 'a'])
  })

  it('finds by the start of every typed word', () => {
    const found = searchEmoji('thu up').map(function toEmoji(entry) {
      return entry.emoji
    })

    expect(found).toEqual(['👍'])
  })

  it('keeps the column when moving down into a shorter row', () => {
    expect(movePlace(rows, { place: 2, key: 'ArrowDown' })).toBe(3)
    expect(movePlace(rows, { place: 3, key: 'ArrowDown' })).toBe(4)
    expect(movePlace(rows, { place: 5, key: 'ArrowUp' })).toBe(3)
  })

  it('moves straight down, not to the start of the row', () => {
    const pairs = layoutRows(sections, 2)

    expect(movePlace(pairs, { place: 1, key: 'ArrowDown' })).toBe(3)
  })

  it('follows the arrow the person sees when reading from the right', () => {
    const start = { place: 1, isRightToLeft: true }

    expect(movePlace(rows, { ...start, key: 'ArrowLeft' })).toBe(2)
    expect(movePlace(rows, { ...start, key: 'ArrowRight' })).toBe(0)
  })

  it('stops at the first and the last emoji', () => {
    expect(movePlace(rows, { place: 0, key: 'ArrowLeft' })).toBe(0)
    expect(movePlace(rows, { place: 6, key: 'ArrowRight' })).toBe(6)
  })
})
