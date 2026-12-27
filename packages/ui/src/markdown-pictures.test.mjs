import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

// Loading a picture tells its owner who reads the answer. So the files of an
// answer have nothing that could load one.
test('an answer never loads a picture by itself', function loadsNothing() {
  const answerFiles = readdirSync(kitFolder).filter(
    function isDrawnAnswer(fileName) {
      return fileName.startsWith('markdown') && fileName.endsWith('.tsx')
    },
  )
  const filesThatLoadPictures = answerFiles.filter(
    function loadsPicture(fileName) {
      const source = readFileSync(`${kitFolder}${fileName}`, 'utf8')

      return source.includes('Image') || source.includes('fetch(')
    },
  )

  expect(answerFiles).toContain('markdown-phrases.tsx')
  expect(filesThatLoadPictures).toEqual([])
})
