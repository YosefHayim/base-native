import type {
  IllustrationScene,
  IllustrationSubject,
} from 'touchmade/illustration'
import { batteryScene } from 'touchmade/illustration-battery'
import { bookScene } from 'touchmade/illustration-book'
import { cameraScene } from 'touchmade/illustration-camera'
import { cartScene } from 'touchmade/illustration-cart'
import { coffeeScene } from 'touchmade/illustration-coffee'
import { downloadScene } from 'touchmade/illustration-download'
import { favoritesScene } from 'touchmade/illustration-favorites'
import { giftScene } from 'touchmade/illustration-gift'
import { hourglassScene } from 'touchmade/illustration-hourglass'
import { keyScene } from 'touchmade/illustration-key'
import { microphoneScene } from 'touchmade/illustration-microphone'
import { musicScene } from 'touchmade/illustration-music'
import { parcelScene } from 'touchmade/illustration-parcel'
import { phoneUpdateScene } from 'touchmade/illustration-phone-update'
import { photosScene } from 'touchmade/illustration-photos'
import { plantScene } from 'touchmade/illustration-plant'
import { receiptScene } from 'touchmade/illustration-receipt'
import { rocketScene } from 'touchmade/illustration-rocket'
import { shieldScene } from 'touchmade/illustration-shield'
import { shopScene } from 'touchmade/illustration-shop'
import { targetScene } from 'touchmade/illustration-target'
import { teamScene } from 'touchmade/illustration-team'
import { ticketScene } from 'touchmade/illustration-ticket'
import { toolsScene } from 'touchmade/illustration-tools'
import { trashScene } from 'touchmade/illustration-trash'
import { trophyScene } from 'touchmade/illustration-trophy'
import { videoScene } from 'touchmade/illustration-video'
import { walletScene } from 'touchmade/illustration-wallet'

import copy from '@/components/illustrations/illustrations/words.json'

export type SceneName = keyof typeof copy.scenes

export interface SceneListing {
  name: SceneName
  subject: IllustrationSubject | IllustrationScene
  // Only for a scene with a file of its own: what the app imports it as.
  importedAs?: string
}

export interface SceneGroup {
  title: string
  note: string
  scenes: readonly SceneListing[]
}

export const sceneGroups: readonly SceneGroup[] = [
  {
    ...copy.sceneGroups.everyday,
    scenes: [
      { name: 'documents', subject: 'documents' },
      { name: 'box', subject: 'box' },
      { name: 'cloud', subject: 'cloud' },
      { name: 'credit-card', subject: 'credit-card' },
      { name: 'search', subject: 'search' },
      { name: 'inbox', subject: 'inbox' },
      { name: 'bell', subject: 'bell' },
      { name: 'calendar', subject: 'calendar' },
      { name: 'chat', subject: 'chat' },
      { name: 'map', subject: 'map' },
      { name: 'lock', subject: 'lock' },
      { name: 'done', subject: 'done' },
    ],
  },
  {
    ...copy.sceneGroups.shopping,
    scenes: [
      { name: 'cart', subject: cartScene, importedAs: 'cartScene' },
      { name: 'parcel', subject: parcelScene, importedAs: 'parcelScene' },
      { name: 'wallet', subject: walletScene, importedAs: 'walletScene' },
      { name: 'receipt', subject: receiptScene, importedAs: 'receiptScene' },
      { name: 'gift', subject: giftScene, importedAs: 'giftScene' },
      { name: 'ticket', subject: ticketScene, importedAs: 'ticketScene' },
      { name: 'shop', subject: shopScene, importedAs: 'shopScene' },
    ],
  },
  {
    ...copy.sceneGroups.media,
    scenes: [
      { name: 'photos', subject: photosScene, importedAs: 'photosScene' },
      { name: 'camera', subject: cameraScene, importedAs: 'cameraScene' },
      { name: 'music', subject: musicScene, importedAs: 'musicScene' },
      { name: 'video', subject: videoScene, importedAs: 'videoScene' },
      { name: 'book', subject: bookScene, importedAs: 'bookScene' },
      {
        name: 'favorites',
        subject: favoritesScene,
        importedAs: 'favoritesScene',
      },
      {
        name: 'microphone',
        subject: microphoneScene,
        importedAs: 'microphoneScene',
      },
    ],
  },
  {
    ...copy.sceneGroups.system,
    scenes: [
      { name: 'tools', subject: toolsScene, importedAs: 'toolsScene' },
      { name: 'shield', subject: shieldScene, importedAs: 'shieldScene' },
      { name: 'key', subject: keyScene, importedAs: 'keyScene' },
      { name: 'trash', subject: trashScene, importedAs: 'trashScene' },
      {
        name: 'download',
        subject: downloadScene,
        importedAs: 'downloadScene',
      },
      { name: 'battery', subject: batteryScene, importedAs: 'batteryScene' },
      {
        name: 'phone-update',
        subject: phoneUpdateScene,
        importedAs: 'phoneUpdateScene',
      },
    ],
  },
  {
    ...copy.sceneGroups.people,
    scenes: [
      { name: 'team', subject: teamScene, importedAs: 'teamScene' },
      { name: 'trophy', subject: trophyScene, importedAs: 'trophyScene' },
      { name: 'rocket', subject: rocketScene, importedAs: 'rocketScene' },
      { name: 'target', subject: targetScene, importedAs: 'targetScene' },
      { name: 'coffee', subject: coffeeScene, importedAs: 'coffeeScene' },
      { name: 'plant', subject: plantScene, importedAs: 'plantScene' },
      {
        name: 'hourglass',
        subject: hourglassScene,
        importedAs: 'hourglassScene',
      },
    ],
  },
]

export const allScenes = sceneGroups.flatMap(function listScenes(group) {
  return group.scenes
})

export function readSceneTitle(scene: SceneListing) {
  return copy.scenes[scene.name].title
}

export function writeSceneSubject({ name, importedAs }: SceneListing) {
  if (importedAs == null) {
    return `subject="${name}"`
  }

  return `subject={${importedAs}}`
}

export function writeSceneImportPath(scene: SceneListing) {
  return `touchmade/illustration-${scene.name}`
}

export function writeSceneCode(scene: SceneListing) {
  const importLines = ["import { Illustration } from 'touchmade/illustration'"]

  if (scene.importedAs != null) {
    const importPath = writeSceneImportPath(scene)

    importLines.push(`import { ${scene.importedAs} } from '${importPath}'`)
  }

  const usageLine = `<Illustration ${writeSceneSubject(scene)} />`

  return [...importLines, '', usageLine].join('\n')
}

// Every typed word has to be in the name, the title or the search words.
export function findScenes(
  groups: readonly SceneGroup[],
  typedText: string,
): readonly SceneGroup[] {
  const typedWords = typedText.trim().toLowerCase().split(' ')

  const groupsWithMatches = groups.map(function keepMatches(group) {
    const scenes = group.scenes.filter(function hasEveryTypedWord(scene) {
      const { title, searchWords } = copy.scenes[scene.name]
      const sceneWords = `${scene.name} ${title} ${searchWords}`.toLowerCase()

      return typedWords.every(function isInScene(typedWord) {
        return sceneWords.includes(typedWord)
      })
    })

    return { ...group, scenes }
  })

  return groupsWithMatches.filter(function hasMatches(group) {
    return group.scenes.length > 0
  })
}
