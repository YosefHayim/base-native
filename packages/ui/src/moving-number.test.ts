import { describe, expect, test } from 'vitest'

import { pickNextSwap, startSwap } from './moving-number-piece'
import {
  isTextRising,
  readTextDirection,
  splitIntoParts,
  splitIntoPieces,
  startTextMovement,
  writeTextBetween,
} from './moving-number-text'

function listPieceIds(text: string): Map<string, string> {
  const pieces = splitIntoParts(text).flatMap(splitIntoPieces)
  const charactersById = new Map<string, string>()

  for (const piece of pieces) {
    charactersById.set(piece.id, piece.characters)
  }

  return charactersById
}

// The pieces that stand still, because they are the same in both texts.
function listStillCharacters(before: string, now: string): string {
  const piecesBefore = listPieceIds(before)
  const stillCharacters: string[] = []

  for (const [id, characters] of listPieceIds(now)) {
    if (piecesBefore.get(id) == characters) {
      stillCharacters.push(characters)
    }
  }

  return stillCharacters.join('')
}

describe('a moving number', function describeMovingNumber() {
  test('moves only the digits that changed', function movesOnlyChanges() {
    expect(listStillCharacters('€1,240.50', '€1,318.50')).toBe('€1,.50')
    expect(listStillCharacters('172 cm', '173 cm')).toBe('17 cm')
  })

  test('keeps the word when the minutes are gone', function keepsWord() {
    expect(listStillCharacters('7 h 45', '7 h')).toBe('7 h')
    expect(listStillCharacters('8 h', '8 h 15')).toBe('8 h')
  })

  test('keeps the currency in front of a longer number', function keepsFront() {
    expect(listStillCharacters('€986.25', '€1,240.25')).toBe('€.25')
  })

  test('comes from below when it grows', function knowsTheWay() {
    expect(isTextRising({ from: '7 h 45', to: '8 h' })).toBe(true)
    expect(isTextRising({ from: '8 h 15', to: '8 h' })).toBe(false)
    expect(isTextRising({ from: '9.5', to: '10' })).toBe(true)
    expect(isTextRising({ from: '-3', to: '-5' })).toBe(false)
    expect(isTextRising({ from: '€1,240', to: '€986' })).toBe(false)
  })

  test('hurries when a change comes right after another', function hurries() {
    const atRest = {
      text: '7 h',
      isRising: true,
      hasChanged: false,
      isMoving: false,
      isFresh: false,
      isHurried: false,
    }

    const firstChange = startTextMovement(atRest, '8 h')
    const changeRightAfter = startTextMovement(firstChange, '9 h')

    expect(firstChange.isHurried).toBe(false)
    expect(changeRightAfter.isHurried).toBe(true)
  })

  test('is written in the direction of its first letter', function readsDirection() {
    expect(readTextDirection('7 h 45')).toBe('ltr')
    expect(readTextDirection('€1,240.50')).toBe('ltr')
    expect(readTextDirection('7 שעות')).toBe('rtl')
  })
})

describe('a digit that moves', function describeSwaps() {
  const sevenToEight = startSwap('7', '8')

  test('leaves for the next one after a calm change', function swapsCalmly() {
    const nextSwap = pickNextSwap({
      swap: sevenToEight,
      characters: '9',
      effect: 'flip',
      isHurried: false,
    })

    expect(nextSwap).toMatchObject({ from: '8', to: '9', isRunning: true })
  })

  test('shows only the newest one under a fast finger', function hurries() {
    const nextSwap = pickNextSwap({
      swap: sevenToEight,
      characters: '9',
      effect: 'flip',
      isHurried: true,
    })

    expect(nextSwap).toMatchObject({ from: '', to: '9', isRunning: true })
  })

  test('drops the old one when another digit hurries', function isOvertaken() {
    const nextSwap = pickNextSwap({
      swap: sevenToEight,
      characters: '8',
      effect: 'flip',
      isHurried: true,
    })

    expect(nextSwap).toMatchObject({ from: '', to: '8' })
  })

  test('stands still when it stays the same', function staysStill() {
    const restingSwap = startSwap('8', '8')

    const nextSwap = pickNextSwap({
      swap: restingSwap,
      characters: '8',
      effect: 'flip',
      isHurried: true,
    })

    expect(restingSwap.isRunning).toBe(false)
    expect(nextSwap).toBe(restingSwap)
  })
})

describe('a counting number', function describeCounting() {
  test('writes the numbers between like the ones at the ends', function counts() {
    const halfway = writeTextBetween({
      from: '€1,240.50',
      to: '€1,250.50',
      share: 0.5,
    })

    expect(halfway).toBe('€1,245.50')
  })

  test('drops the comma below a thousand', function dropsComma() {
    const nearTheEnd = writeTextBetween({
      from: '$1,010 left',
      to: '$990 left',
      share: 0.9,
    })

    expect(nearTheEnd).toBe('$992 left')
  })

  test('passes through zero', function passesZero() {
    const from = '-4°'
    const to = '6°'

    expect(writeTextBetween({ from, to, share: 0.2 })).toBe('-2°')
    expect(writeTextBetween({ from, to, share: 0.6 })).toBe('2°')
  })

  test('keeps the zero in front of the decimals', function keepsZero() {
    expect(writeTextBetween({ from: '0.95', to: '0.05', share: 0.5 })).toBe(
      '0.50',
    )
  })

  test('ends on exactly the new text', function endsRight() {
    expect(writeTextBetween({ from: '7', to: '1,204', share: 1 })).toBe('1,204')
  })

  test('shows a time at once, as there is no 07:75', function skipsClock() {
    expect(writeTextBetween({ from: '07:30', to: '08:20', share: 0.5 })).toBe(
      '08:20',
    )
    expect(writeTextBetween({ from: '7 h 45', to: '8 h 15', share: 0.5 })).toBe(
      '8 h 15',
    )
  })
})
