import { Illustration } from 'base-native/illustration'

import copy from '@/copy/illustrations.json'

import { allScenes, writeSceneImportPath } from '../illustration-scenes'
import { createPlayground } from '../playground-section/playground'

const importsByPath: Record<string, object> = {
  'base-native/illustration': { Illustration },
}

const scenesWithTheirOwnFile: Record<string, unknown> = {}

for (const scene of allScenes) {
  if (scene.importedAs != null) {
    const importPath = writeSceneImportPath(scene)

    importsByPath[importPath] = { [scene.importedAs]: scene.subject }
    scenesWithTheirOwnFile[scene.name] = scene.subject
  }
}

const sceneNames = allScenes.map(function readName(scene) {
  return scene.name
})

export const illustrationsPlayground = createPlayground({
  control: Illustration,
  apiRows: copy.api,
  importsByPath,
  kinds: { subject: { type: 'choice', choices: sceneNames } },
  importedChoices: { subject: scenesWithTheirOwnFile },
  start: <Illustration animated size="lg" status="empty" subject="box" />,
})
