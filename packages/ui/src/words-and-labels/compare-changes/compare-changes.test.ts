import { describe, expect, test } from 'vitest'

import {
  type ComparedLine,
  compareTexts,
  countLines,
  foldUnchanged,
  isSameLine,
  pairLines,
  readLineText,
} from '../text/changes'

function writeLines(lines: readonly ComparedLine[]) {
  return lines.map(function writeLine(line) {
    return `${line.kind} ${readLineText(line)}`
  })
}

function listChangedWords(lines: readonly ComparedLine[]) {
  return lines.flatMap(function readChanged({ kind, pieces }) {
    return pieces
      .filter(function isMarked({ isChanged }) {
        return isChanged
      })
      .map(function writePiece({ text }) {
        return `${kind} ${text.trim()}`
      })
  })
}

function readVersion(
  lines: readonly ComparedLine[],
  otherKind: 'removed' | 'added',
) {
  return lines
    .filter(function belongsToVersion({ kind }) {
      return kind != otherKind
    })
    .map(readLineText)
    .join('\n')
}

function describeCompareChanges() {
  test('both versions can be read back from the comparison, word for word', function losesNothing() {
    const before = 'Dear guest,\n\nBreakfast is at 8.\nThe pool is closed.\n'
    const after = 'Dear guest,\nBreakfast is at 9 on Sundays.\n\nSee you soon'
    const lines = compareTexts(before, after)

    expect(readVersion(lines, 'added')).toBe(before)
    expect(readVersion(lines, 'removed')).toBe(after)
  })

  test('a line in the middle that is new is the only change', function findsNewLine() {
    const lines = compareTexts('Milk\nBread', 'Milk\nEggs\nBread')

    expect(writeLines(lines)).toEqual(['same Milk', 'added Eggs', 'same Bread'])
  })

  test('in a changed line only the words that differ are marked', function marksWords() {
    const lines = compareTexts(
      'You can cancel until 14 days before',
      'You can cancel until 7 days before',
    )

    expect(listChangedWords(lines)).toEqual(['removed 14', 'added 7'])
  })

  test('two lines with nothing in common are not mixed word by word', function keepsTextsApart() {
    const lines = compareTexts('Pets are welcome', 'No smoking inside')

    expect(listChangedWords(lines)).toEqual([])
    expect(countLines(lines, 'removed')).toBe(1)
    expect(countLines(lines, 'added')).toBe(1)
  })

  test('two texts that are the same have no changes, whatever wrote them', function ignoresLineEnds() {
    const lines = compareTexts('One\r\nTwo', 'One\nTwo')

    expect(lines.every(isSameLine)).toBe(true)
  })

  test('a text that is new has only added lines, and no line for the empty one', function comparesEmpty() {
    expect(writeLines(compareTexts('', 'Hello'))).toEqual(['added Hello'])
    expect(compareTexts('', '')).toEqual([])
  })

  test('beside each other, a new line stands next to the one it replaced', function pairsChange() {
    const [, pair, lonelyPair] = pairLines(
      compareTexts('Title\nOpen at 8', 'Title\nOpen at 9\nClosed on Monday'),
    )

    expect(pair?.before && readLineText(pair.before)).toBe('Open at 8')
    expect(pair?.after && readLineText(pair.after)).toBe('Open at 9')
    expect(lonelyPair?.before).toBeNull()
  })

  test('only stretches without a change fold away', function foldsUnchanged() {
    const before = Array.from({ length: 20 }, function writeRule(_, place) {
      return `Rule ${place}`
    })
    const after = before.with(10, 'Another rule')
    const parts = foldUnchanged({
      rows: compareTexts(before.join('\n'), after.join('\n')),
      isUnchanged: isSameLine,
      linesAround: 2,
    })

    const foldedCounts = parts.map(function countFolded(part) {
      return part.isFolded && part.rows.length
    })

    expect(foldedCounts).toEqual([8, false, 7])
  })

  test('a contract of a thousand lines, all of them changed, is compared in time', function staysFast() {
    const before = Array.from({ length: 1000 }, function writeLine(_, place) {
      return `Paragraph ${place} costs ${place} euro`
    })
    const after = before.map(function raisePrice(line) {
      return `${line} a month`
    })
    const lines = compareTexts(before.join('\n'), after.join('\n'))

    expect(countLines(lines, 'added')).toBe(1000)
    // Milliseconds. It takes a tenth of that, and more on a busy computer.
  }, 2000)
}

describe('compare changes', describeCompareChanges)
