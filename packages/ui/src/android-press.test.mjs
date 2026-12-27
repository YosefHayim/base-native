import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

// Biome ends an opening tag at the end of a line.
function readOpeningTag(sourceAfterName) {
  const [tag] = sourceAfterName.split('>\n')

  return tag
}

function letsPressesThroughText(source) {
  const [, ...partsAfterText] = source.split('<Text')

  return partsAfterText.some(function hasPointerEvents(part) {
    const isTextInput = part.startsWith('Input')

    return (
      isTextInput == false && readOpeningTag(part).includes('pointerEvents')
    )
  })
}

// Android ignores pointerEvents on a Text, so the words keep the press and the
// button below them never hears of it. A View around the words lets it through.
test('no words cover a button on Android', function letsPressesThrough() {
  const filesWithCoveredButtons = readdirSync(kitFolder)
    .filter(function isScreenFile(fileName) {
      return fileName.endsWith('.tsx')
    })
    .filter(function coversButton(fileName) {
      return letsPressesThroughText(
        readFileSync(`${kitFolder}${fileName}`, 'utf8'),
      )
    })

  expect(filesWithCoveredButtons).toEqual([])
})
