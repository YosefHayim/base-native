import { describe, expect, test } from 'vitest'

import {
  fillCells,
  pickCellAlign,
  pickNextLetter,
  readsRightToLeft,
} from './departure-board-drum'

const TOO_MANY_FLIPS = 50

function listFlips(from: string, target: string): string {
  let shownLetter = from
  let letters = ''

  while (shownLetter != target && letters.length < TOO_MANY_FLIPS) {
    shownLetter = pickNextLetter(shownLetter, target)
    letters += shownLetter
  }

  return letters
}

function turnsThroughTheLettersBetween() {
  expect(listFlips('B', 'E')).toBe('CDE')
}

function neverTurnsMoreThanSixFlaps() {
  expect(listFlips('B', 'T')).toBe('OPQRST')
}

function onlyTurnsForward() {
  expect(listFlips('5', '4')).toBe(' 01234')
}

function goesPastTheEndOfTheDrum() {
  expect(listFlips('.', '0')).toBe('- 0')
}

function landsOnAnAccentedLetter() {
  expect(listFlips('A', 'Ç')).toBe('BÇ')
}

function landsOnALetterTheDrumDoesNotKnow() {
  expect(listFlips('א', 'ש')).toBe('ש')
}

describe('a cell on its way to a letter', function describeFlips() {
  test('turns through the letters between', turnsThroughTheLettersBetween)
  test('never turns more than six flaps', neverTurnsMoreThanSixFlaps)
  test('only turns forward', onlyTurnsForward)
  test('goes past the end of the drum', goesPastTheEndOfTheDrum)
  test('lands on an accented letter', landsOnAnAccentedLetter)
  test(
    'lands on a letter the drum does not know',
    landsOnALetterTheDrumDoesNotKnow,
  )
})

function fillsTheRestWithBlanks() {
  const letters = fillCells({ text: 'Faro', cells: 6, align: 'start' })

  expect(letters).toEqual(['F', 'A', 'R', 'O', ' ', ' '])
}

function putsBlanksInFrontAtTheEndSide() {
  const letters = fillCells({ text: '7', cells: 2, align: 'end' })

  expect(letters).toEqual([' ', '7'])
}

function cutsOffALongText() {
  const letters = fillCells({ text: 'Valença', cells: 5, align: 'start' })

  expect(letters.join('')).toBe('VALEN')
}

function givesAnAccentedLetterOneCell() {
  const text = 'São'.normalize('NFD')
  const letters = fillCells({ text, cells: 3, align: 'start' })

  expect(letters).toEqual(['S', 'Ã', 'O'])
}

describe('text in the cells', function describeCells() {
  test('fills the rest with blanks', fillsTheRestWithBlanks)
  test(
    'puts the blanks in front at the end side',
    putsBlanksInFrontAtTheEndSide,
  )
  test('cuts off a text that is too long', cutsOffALongText)
  test('gives an accented letter one cell', givesAnAccentedLetterOneCell)
})

function knowsHebrewFromATime() {
  expect(readsRightToLeft('חיפה')).toBe(true)
  expect(readsRightToLeft('18:04')).toBe(false)
}

function keepsATimeOnTheStartSideOfAHebrewBoard() {
  const align = pickCellAlign({
    align: 'start',
    isTextRightToLeft: false,
    isBoardRightToLeft: true,
  })

  expect(align).toBe('end')
}

function keepsTheSideWhenTextAndBoardAgree() {
  const align = pickCellAlign({
    align: 'end',
    isTextRightToLeft: true,
    isBoardRightToLeft: true,
  })

  expect(align).toBe('end')
}

describe('reading direction', function describeDirection() {
  test('knows Hebrew from a time', knowsHebrewFromATime)
  test(
    'keeps a time on the start side of a Hebrew board',
    keepsATimeOnTheStartSideOfAHebrewBoard,
  )
  test(
    'keeps the side when text and board agree',
    keepsTheSideWhenTextAndBoardAgree,
  )
})
