import { existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

import { listComponentFiles } from './component-files.mjs'

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url))

// The parts of a look start with its name, such as people-soft-hair.
const looks = ['people-soft', 'people-cut', 'people-ink'].filter(
  function isDrawn(look) {
    return existsSync(join(sourceDirectory, `${look}.tsx`))
  },
)

function listLooksIn(controlName) {
  const files = listComponentFiles(sourceDirectory, controlName)

  return looks.filter(function isCopied(look) {
    return files.some(function belongsToLook(file) {
      return basename(file).startsWith(look)
    })
  })
}

test('one look brings no other look along', function checkLooks() {
  expect(looks).toContain('people-soft')

  for (const look of looks) {
    expect(listLooksIn(look)).toEqual([look])
  }
})

test('the design carries no look, so an app only pays for its own', function checkDesign() {
  expect(listLooksIn('design')).toEqual([])
  expect(listLooksIn('design-provider')).toEqual([])
})

test('an avatar brings only the default look', function checkAvatar() {
  expect(listLooksIn('avatar')).toEqual(['people-soft'])
})
