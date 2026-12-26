import { describe, expect, test } from 'vitest'

import {
  describeSoftShapes,
  readLensFocus,
  readWordsDirection,
  splitIntoLines,
} from './peek-words'

const blockSize = { width: 200, height: 72 }
const lineHeight = 24

function keepsLinesAndWords() {
  const lines = splitIntoLines('Rua das Flores\nLisboa')

  const texts = lines.map(function listTexts(line) {
    return line.words.map(function readText(word) {
      return word.text
    })
  })

  expect(texts).toEqual([['Rua', 'das', 'Flores'], ['Lisboa']])
}

function countsWordsAcrossLines() {
  const [, secondLine] = splitIntoLines('Rua das Flores\nLisboa Portugal')

  const places = secondLine?.words.map(function readPlace(word) {
    return word.place
  })

  expect(places).toEqual([3, 4])
}

function endsLineWithoutSpace() {
  const [line] = splitIntoLines('482 913')

  const lineEnds = line?.words.map(function readLineEnd(word) {
    return word.isLastOnLine
  })

  expect(lineEnds).toEqual([false, true])
}

function drawsOneShapePerLetter() {
  expect(describeSoftShapes(7)).toHaveLength(7)
  expect(describeSoftShapes(0)).toHaveLength(0)
}

function keepsShapesInsideLine() {
  for (const shape of describeSoftShapes(60)) {
    expect(shape.height).toBeLessThanOrEqual(0.5)
    expect(shape.strength).toBeLessThanOrEqual(1)
  }
}

function measuresFromTheMiddle() {
  const focus = readLensFocus({
    point: { x: 130, y: 30 },
    blockSize,
    lineHeight,
  })

  expect(focus).toEqual({ x: 30, y: -6 })
}

function stopsAtTheLastLetter() {
  const focus = readLensFocus({
    point: { x: 420, y: 400 },
    blockSize,
    lineHeight,
  })

  expect(focus).toEqual({ x: 100, y: 24 })
}

function staysOnASingleLine() {
  const focus = readLensFocus({
    point: { x: 100, y: 2 },
    blockSize: { width: 200, height: lineHeight },
    lineHeight,
  })

  expect(focus.y).toBeCloseTo(0)
}

function keepsNumbersLeftToRight() {
  expect(readWordsDirection('4929 1877 0463 2208')).toBe('ltr')
  expect(readWordsDirection('Inês Valadares')).toBe('ltr')
}

function turnsHebrewAndArabicAround() {
  expect(readWordsDirection('רחוב הרצל 12')).toBe('rtl')
  expect(readWordsDirection('شارع النيل 7')).toBe('rtl')
}

function describeHiddenWords() {
  test('every line and word keeps its place', keepsLinesAndWords)
  test('words sharpen in reading order across lines', countsWordsAcrossLines)
  test('the last word of a line has no space after it', endsLineWithoutSpace)
  test('each hidden letter gets one soft shape', drawsOneShapePerLetter)
  test('no soft shape is cut off by its line', keepsShapesInsideLine)
}

function describeLens() {
  test('the lens is measured from the middle', measuresFromTheMiddle)
  test('the lens stops at the last letter and line', stopsAtTheLastLetter)
  test('the lens runs straight along a single line', staysOnASingleLine)
}

function describeDirection() {
  test('a card number is never turned around', keepsNumbersLeftToRight)
  test('Hebrew and Arabic run right to left', turnsHebrewAndArabicAround)
}

describe('hidden words', describeHiddenWords)
describe('lens', describeLens)
describe('direction', describeDirection)
