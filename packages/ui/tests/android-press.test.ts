import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.ts'

// Biome ends an opening tag at the end of a line.
function readOpeningTag(sourceAfterName: string) {
  const [tag = ''] = sourceAfterName.split('>\n')

  return tag
}

function letsPressesThroughText(source: string) {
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
  const filesWithCoveredButtons = kitFiles
    .filter(function isScreenFile({ fileName }) {
      return fileName.endsWith('.tsx')
    })
    .filter(function coversButton({ source }) {
      return letsPressesThroughText(source)
    })
    .map(function readFileName({ fileName }) {
      return fileName
    })

  expect(filesWithCoveredButtons).toEqual([])
})
