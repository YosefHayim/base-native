import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))
const pagesFolder = fileURLToPath(
  new URL('../../../apps/preview/src/pages/', import.meta.url),
)

function listDrawnFiles(folder) {
  const fileNames = readdirSync(folder).filter(function isDrawn(fileName) {
    return fileName.endsWith('.tsx')
  })

  return fileNames.map(function toDrawnFile(fileName) {
    return { fileName, source: readFileSync(`${folder}${fileName}`, 'utf8') }
  })
}

function movesByShares(source) {
  const [, ...partsAfterRange] = source.split('outputRange:')

  return partsAfterRange.some(function startsWithShares(part) {
    const [range] = part.split(']')

    return range.includes('%')
  })
}

function movesOutsideJavaScript(source) {
  return (
    source.includes('useNativeDriver: canUseNativeDriver()') ||
    source.includes('useNativeDriver: Platform.OS') ||
    source.includes('useNativeDriver: true')
  )
}

// React Native turns every end of a movement into a number there. A share such
// as '50%' is none, so the whole app closes.
test('nothing moves by a share of its size outside JavaScript, which closes the app on a phone', function movesInPoints() {
  const drawnFiles = [
    ...listDrawnFiles(kitFolder),
    ...listDrawnFiles(pagesFolder),
  ]
  const filesThatCloseTheApp = drawnFiles
    .filter(function closesTheApp({ source }) {
      return movesOutsideJavaScript(source) && movesByShares(source)
    })
    .map(function toFileName({ fileName }) {
      return fileName
    })

  expect(filesThatCloseTheApp).toEqual([])
})
