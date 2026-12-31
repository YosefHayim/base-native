import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.ts'

// These show only words and pictures, or a copy that takes no touch. Nobody can
// open a list in them, so going back may close them at once.
const WINDOWS_WITHOUT_FIELDS = [
  'feature-tour-parts.tsx',
  'hint-parts.tsx',
  'image-viewer-parts.tsx',
  'reaction-picker.tsx',
  'source-peek-card.tsx',
  'theme-spread-layer.tsx',
  'thumb-menu-parts.tsx',
]

const windows = kitFiles.filter(function opensAWindow({ source }) {
  return source.includes('<Modal')
})

function listFilesWithout(words: string) {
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
