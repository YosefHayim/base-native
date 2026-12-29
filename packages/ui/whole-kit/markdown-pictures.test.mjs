import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.mjs'

function readFileName({ fileName }) {
  return fileName
}

// Loading a picture tells its owner who reads the answer. So the files of an
// answer have nothing that could load one.
test('an answer never loads a picture by itself', function loadsNothing() {
  const answerFiles = kitFiles.filter(function isDrawnAnswer({ fileName }) {
    return fileName.startsWith('markdown') && fileName.endsWith('.tsx')
  })
  const filesThatLoadPictures = answerFiles.filter(function loadsPicture({
    source,
  }) {
    return source.includes('Image') || source.includes('fetch(')
  })

  expect(answerFiles.map(readFileName)).toContain('markdown-phrases.tsx')
  expect(filesThatLoadPictures.map(readFileName)).toEqual([])
})
