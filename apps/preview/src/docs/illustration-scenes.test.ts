import { expect, test } from 'vitest'

import {
  allScenes,
  findScenes,
  sceneGroups,
  writeSceneCode,
} from './illustration-scenes'

function listFoundNames(typedText: string) {
  return findScenes(sceneGroups, typedText).flatMap(
    function listGroupNames(group) {
      return group.scenes.map(function readName(scene) {
        return scene.name
      })
    },
  )
}

test('somebody finds a scene by the word they have for it', function findsByMeaning() {
  expect(listFoundNames('basket')).toEqual(['cart'])
  expect(listFoundNames('  Offline ')).toEqual(['cloud'])
  expect(listFoundNames('empty checkout')).toEqual(['cart'])
})

test('without a search every scene is there', function showsAll() {
  expect(listFoundNames('')).toHaveLength(40)
  expect(listFoundNames('unicorn')).toEqual([])
})

test('the copied code imports the scene only when it has its own file', function copiesTheRightImport() {
  const [documents] = allScenes

  const phoneUpdate = allScenes.find(function isPhoneUpdate(scene) {
    return scene.name == 'phone-update'
  })

  if (documents == null || phoneUpdate == null) {
    throw new Error('a scene is missing from the list')
  }

  expect(
    writeSceneCode(documents),
  ).toBe(`import { Illustration } from 'base-native/illustration'

<Illustration subject="documents" />`)

  expect(
    writeSceneCode(phoneUpdate),
  ).toBe(`import { Illustration } from 'base-native/illustration'
import { phoneUpdateScene } from 'base-native/illustration-phone-update'

<Illustration subject={phoneUpdateScene} />`)
})
