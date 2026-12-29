import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))
const pagesFolder = fileURLToPath(
  new URL('../../../apps/preview/src/pages/', import.meta.url),
)

function listSourceFiles(folder) {
  const fileNames = readdirSync(folder).filter(function isSource(fileName) {
    const isTypeScript = fileName.endsWith('.ts') || fileName.endsWith('.tsx')

    return isTypeScript && fileName.includes('.test.') == false
  })

  return fileNames.map(function toSourceFile(fileName) {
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
    source.includes('canUseNativeDriver()') ||
    source.includes('useNativeDriver: Platform.OS') ||
    source.includes('useNativeDriver: true')
  )
}

// The web has no native driver, and React Native Web warns about it.
test('every movement of the kit asks if there is a native driver', function asksFirst() {
  const filesThatDontAsk = listSourceFiles(kitFolder)
    .filter(function takesItForGranted({ source }) {
      return source.includes('useNativeDriver: true')
    })
    .map(function toFileName({ fileName }) {
      return fileName
    })

  expect(filesThatDontAsk).toEqual([])
})

// React Native turns every end of a movement into a number there. A share such
// as '50%' is none, so the whole app closes. This looks at one file at a time:
// a share in one file that another file moves is not seen.
test('nothing moves by a share of its size outside JavaScript, which closes the app on a phone', function movesInPoints() {
  const sourceFiles = [
    ...listSourceFiles(kitFolder),
    ...listSourceFiles(pagesFolder),
  ]
  const filesThatCloseTheApp = sourceFiles
    .filter(function closesTheApp({ source }) {
      return movesOutsideJavaScript(source) && movesByShares(source)
    })
    .map(function toFileName({ fileName }) {
      return fileName
    })

  expect(filesThatCloseTheApp).toEqual([])
})
