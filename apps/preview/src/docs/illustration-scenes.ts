import type {
  IllustrationScene,
  IllustrationSubject,
} from 'base-native/illustration'
import { batteryScene } from 'base-native/illustration-battery'
import { bookScene } from 'base-native/illustration-book'
import { cameraScene } from 'base-native/illustration-camera'
import { cartScene } from 'base-native/illustration-cart'
import { coffeeScene } from 'base-native/illustration-coffee'
import { downloadScene } from 'base-native/illustration-download'
import { favoritesScene } from 'base-native/illustration-favorites'
import { giftScene } from 'base-native/illustration-gift'
import { hourglassScene } from 'base-native/illustration-hourglass'
import { keyScene } from 'base-native/illustration-key'
import { microphoneScene } from 'base-native/illustration-microphone'
import { musicScene } from 'base-native/illustration-music'
import { parcelScene } from 'base-native/illustration-parcel'
import { phoneUpdateScene } from 'base-native/illustration-phone-update'
import { photosScene } from 'base-native/illustration-photos'
import { plantScene } from 'base-native/illustration-plant'
import { receiptScene } from 'base-native/illustration-receipt'
import { rocketScene } from 'base-native/illustration-rocket'
import { shieldScene } from 'base-native/illustration-shield'
import { shopScene } from 'base-native/illustration-shop'
import { targetScene } from 'base-native/illustration-target'
import { teamScene } from 'base-native/illustration-team'
import { ticketScene } from 'base-native/illustration-ticket'
import { toolsScene } from 'base-native/illustration-tools'
import { trashScene } from 'base-native/illustration-trash'
import { trophyScene } from 'base-native/illustration-trophy'
import { videoScene } from 'base-native/illustration-video'
import { walletScene } from 'base-native/illustration-wallet'

import copy from '@/copy/illustrations.json'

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
  return `base-native/illustration-${scene.name}`
}

export function writeSceneCode(scene: SceneListing) {
  const importLines = [
    "import { Illustration } from 'base-native/illustration'",
  ]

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
