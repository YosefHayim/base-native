import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import {
  FIRST_SOURCE_LINE,
  firstCoinChoices,
  listUntouchedCoinLines,
  writeCoinSource,
} from './coin-source'

const sourceAddress = new URL(
  '../../../../packages/ui/src/play/turning-medal/turning-medal.tsx',
  import.meta.url,
)

describe('the code beside the coin', function describeCoinCode() {
  it('shows the lines that stand in the file a visitor would own', function readsRealFile() {
    const fileLines = readFileSync(sourceAddress, 'utf8').split('\n')
    const shownLines = listUntouchedCoinLines()
    const firstPlace = FIRST_SOURCE_LINE - 1

    expect(shownLines).toEqual(
      fileLines.slice(firstPlace, firstPlace + shownLines.length),
    )
  })

  it('marks only the line of the value a visitor changed', function marksOneLine() {
    const lines = writeCoinSource({
      ...firstCoinChoices,
      metal: null,
      size: 220,
      spins: false,
    })
    const changedTexts = lines
      .filter(function isChanged(line) {
        return line.isChanged
      })
      .map(function readText(line) {
        return line.text
      })

    expect(changedTexts).toEqual(['  size = 220,'])
  })
})
