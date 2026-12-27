import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

// These show only words and pictures, or a copy that takes no touch. Nobody can
// open a list in them, so going back may close them at once.
const WINDOWS_WITHOUT_FIELDS = [
  'feature-tour.tsx',
  'header-navigation.tsx',
  'hint.tsx',
  'image-viewer.tsx',
  'native-select.tsx',
  'reaction-picker.tsx',
  'source-peek-card.tsx',
  'theme-spread-layer.tsx',
  'thumb-menu.tsx',
]

const windows = readdirSync(kitFolder)
  .filter(function isScreenFile(fileName) {
    return fileName.endsWith('.tsx')
  })
  .map(function readScreenFile(fileName) {
    return { fileName, source: readFileSync(`${kitFolder}${fileName}`, 'utf8') }
  })
  .filter(function opensAWindow({ source }) {
    return source.includes('<Modal')
  })

function listFilesWithout(words) {
  return windows
    .filter(function missesTheWords({ source }) {
      return source.includes(words) == false
    })
    .map(function readFileName({ fileName }) {
      return fileName
    })
}

test('on Android, going back closes an open list first in every window that can hold one', function closesListFirst() {
  expect(listFilesWithout('onRequestClose={goBack}')).toEqual(
    WINDOWS_WITHOUT_FIELDS,
  )
})

test('every window that can hold a list tells it where the window starts', function tellsItsTop() {
  expect(listFilesWithout('<WindowTop ')).toEqual(WINDOWS_WITHOUT_FIELDS)
})
