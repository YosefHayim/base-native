import { Illustration } from 'touchmade/illustration'

import copy from '@/copy/illustrations.json'

import {
  allScenes,
  writeSceneImportPath,
} from '@/docs/catalogue/illustration-scenes'
import { createPlayground } from '@/docs/playground-section/playground'

const importsByPath: Record<string, object> = {
  'touchmade/illustration': { Illustration },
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
