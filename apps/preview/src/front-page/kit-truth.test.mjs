import { readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { listCopiedFiles } from '../../built-site/component-facts.mjs'
import { shownParts } from './shown-parts'
import {
  FIRST_LINE_NUMBER,
  FIRST_TRACK_WIDTH,
  writeTrackLines,
} from './track-lines'

const switchSource = new URL(
  '../../../../packages/ui/src/choices/switch.tsx',
  import.meta.url,
)

test('the page shows the lines of the switch as they stand in the kit', function showsRealLines() {
  const shownLines = writeTrackLines(FIRST_TRACK_WIDTH)
  const sourceLines = readFileSync(switchSource, 'utf8').split('\n')
  const firstLine = FIRST_LINE_NUMBER - 1

  expect(shownLines).toEqual(
    sourceLines.slice(firstLine, firstLine + shownLines.length),
  )
})

test('every part in the rows can be added with the command below it', function hasRealCommands() {
  for (const { command } of [...shownParts.day, ...shownParts.night]) {
    expect(listCopiedFiles(command).length).toBeGreaterThan(0)
  }
})
