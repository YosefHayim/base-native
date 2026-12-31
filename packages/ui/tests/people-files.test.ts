import { basename } from 'node:path'
import { expect, test } from 'vitest'

import {
  listKnownComponentFiles,
  pickComponentFile,
} from '../command/component-files.ts'
import { kitFolder } from './kit-files.ts'

// The parts of a look start with its name, such as people-soft-hair.
const looks = ['people-soft', 'people-cut', 'people-ink'].filter(
  function isDrawn(look) {
    return pickComponentFile(look, kitFolder) != null
  },
)

function listLooksIn(controlName: string) {
  const files = listKnownComponentFiles(kitFolder, controlName)

  return looks.filter(function isCopied(look) {
    return files.some(function belongsToLook(file: string) {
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

const planLooks = [
  'plan-mark',
  'plan-ring',
  'plan-label',
  'plan-bezel',
  'plan-eclipse',
  'plan-banknote',
]

test('an avatar brings only the small mark for a paid plan', function checkPlans() {
  const files = listKnownComponentFiles(kitFolder, 'avatar')
  const broughtLooks = planLooks.filter(function isBrought(look) {
    return files.some(function belongsToLook(file: string) {
      return file.includes(look)
    })
  })

  expect(broughtLooks).toEqual(['plan-mark'])
})
