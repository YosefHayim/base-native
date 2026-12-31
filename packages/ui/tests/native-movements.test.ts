import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.ts'

const examplesFolder = fileURLToPath(
  new URL('../../../apps/preview/src/examples/', import.meta.url),
)

function listExampleFiles() {
  const everyFileName = readdirSync(examplesFolder, {
    recursive: true,
    encoding: 'utf8',
  })
  const fileNames = everyFileName.filter(function isSource(fileName) {
    const isTypeScript = fileName.endsWith('.ts') || fileName.endsWith('.tsx')

    return isTypeScript && fileName.includes('.test.') == false
  })

  return fileNames.map(function toSourceFile(fileName) {
    const source = readFileSync(`${examplesFolder}${fileName}`, 'utf8')

    return { fileName, source }
  })
}

function movesByShares(source: string) {
  const [, ...partsAfterRange] = source.split('outputRange:')

  return partsAfterRange.some(function startsWithShares(part) {
    const [range = ''] = part.split(']')

    return range.includes('%')
  })
}

function movesOutsideJavaScript(source: string) {
  return (
    source.includes('canUseNativeDriver()') ||
    source.includes('useNativeDriver: Platform.OS') ||
    source.includes('useNativeDriver: true')
  )
}

// The web has no native driver, and React Native Web warns about it.
test('every movement of the kit asks if there is a native driver', function asksFirst() {
  const filesThatDontAsk = kitFiles
    .filter(function takesItForGranted({ source }) {
      return source.includes('useNativeDriver: true')
    })
    .map(function toFileName({ fileName }) {
      return fileName
    })

  expect(filesThatDontAsk).toEqual([])
})

// React Native before Expo 58 reads "45.2px 30px" as 2 points and 30 points, and
// a head flew off its neck. As a list, [45.2, 30, 0], it reads every number right.
// The one style here that only a browser gets is a text on purpose.
test('what something turns around is a list when it is calculated, never a text', function givesNumbers() {
  const filesWithCalculatedTexts = kitFiles
    .filter(function writesText({ source }) {
      return source.includes('transformOrigin: `')
    })
    .map(function toPath({ path }) {
      return path
    })

  expect(filesWithCalculatedTexts).toEqual(['theme/theme-scene/looks.ts'])
})

// React Native turns every end of a movement into a number there. A share such
// as '50%' is none, so the whole app closes. This looks at one file at a time:
// a share in one file that another file moves is not seen.
test('nothing moves by a share of its size outside JavaScript, which closes the app on a phone', function movesInPoints() {
  const exampleFiles = listExampleFiles()
  const sourceFiles = [...kitFiles, ...exampleFiles]
  const filesThatCloseTheApp = sourceFiles
    .filter(function closesTheApp({ source }) {
      return movesOutsideJavaScript(source) && movesByShares(source)
    })
    .map(function toFileName({ fileName }) {
      return fileName
    })

  expect(exampleFiles.length).toBeGreaterThan(300)
  expect(filesThatCloseTheApp).toEqual([])
})
