import { existsSync, globSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { expect, test } from 'vitest'

import {
  findPlaceInGroup,
  listPublishedNames,
} from '../command/component-copies.ts'
import {
  isFolderOfComponent,
  readComponentName,
} from '../command/component-files.ts'
import packageDetails from '../package.json'
import { kitFiles, kitFolder } from './kit-files.ts'

// "buttons/copy-button/copy-button-parts.tsx" says "copy-button" twice, and
// "buttons/copy-button/parts.tsx" is right. Only the main file has the name of
// the folder, because an editor and an app show a file without its folder.
test('no file repeats the name of the component folder it is in', function refusesRepeatedNames() {
  // With the tests, which are no kitFiles.
  const everyPath = readdirSync(kitFolder, {
    recursive: true,
    encoding: 'utf8',
  })
  const repeatingPaths = everyPath.filter(function repeatsItsFolder(path) {
    const folder = dirname(path)
    const isInComponent = isFolderOfComponent(join(kitFolder, folder))

    return isInComponent && basename(path).startsWith(`${basename(folder)}-`)
  })

  expect(repeatingPaths).toEqual([])
})

// "buttons/copy-button-parts.tsx" beside the copy button belongs in the folder
// "buttons/copy-button". What people add by its own name, such as button-group,
// is a component and no part of the button.
test('a component with more than one file has its own folder', function hasOwnFolder() {
  const publishedNames = listPublishedNames()

  // Every file that has a whole name of its own, and is not one of many "parts".
  const mainFiles = kitFiles
    .filter(function hasWholeName({ fileName, path }) {
      return basename(path) == fileName
    })
    .map(function describeFile({ fileName, path }) {
      return {
        path,
        name: readComponentName(fileName),
        group: dirname(findPlaceInGroup(join(kitFolder, path))),
      }
    })

  const loosePaths = mainFiles
    .filter(function isNotPublished({ name }) {
      return publishedNames.includes(name) == false
    })
    .filter(function isPartOfAnother({ name, group }) {
      return mainFiles.some(function isItsComponent(component) {
        return component.group == group && name.startsWith(`${component.name}-`)
      })
    })
    .map(function readPath({ path }) {
      return path
    })

  expect(mainFiles.length).toBeGreaterThan(400)
  expect(loosePaths).toEqual([])
})

// They hold many small things of one kind, and no component.
const COLLECTIONS = ['buttons/press-movements', 'icons/moving', 'icons/single']

test('the main file of a component has the name of its folder', function hasMainFile() {
  const foldersInGroups = kitFiles
    .map(function readFolder({ path }) {
      return dirname(path)
    })
    .filter(function isInGroup(folder) {
      return folder.includes('/')
    })
  const foldersWithoutMainFile = foldersInGroups.filter(
    function hasNoMainFile(folder) {
      return isFolderOfComponent(join(kitFolder, folder)) == false
    },
  )

  expect([...new Set(foldersWithoutMainFile)].toSorted()).toEqual(COLLECTIONS)
})

// An "index.tsx" would look like every other one in an editor.
test('no file is called "index"', function refusesIndexFiles() {
  const everyPath = readdirSync(kitFolder, {
    recursive: true,
    encoding: 'utf8',
  })
  const indexPaths = everyPath.filter(function isIndex(path) {
    return basename(path).startsWith('index.')
  })

  expect(indexPaths).toEqual([])
})

// The groups that components are sorted into, and the folders for what they
// share. A new one is a decision, so it is added here by hand.
const MAIN_FOLDERS = [
  'ai',
  'buttons',
  'charts',
  'chat',
  'choices',
  'dates-and-times',
  'design',
  'device',
  'feedback',
  'fields',
  'hooks',
  'icons',
  'illustrations',
  'kit',
  'layout',
  'lists-and-tables',
  'maps-and-places',
  'media',
  'motion',
  'navigation',
  'overlays',
  'people',
  'play',
  'screens',
  'shop',
  'sliders',
  'theme',
  'words-and-labels',
]

test('the kit has no main folder but the known ones', function refusesNewFolders() {
  const entries = readdirSync(kitFolder, { withFileTypes: true })
  const folderNames = entries
    .filter(function isFolder(entry) {
      return entry.isDirectory()
    })
    .map(function readName(folder) {
      return folder.name
    })

  expect(folderNames.toSorted()).toEqual(MAIN_FOLDERS)
})

test('every file lies in a folder, and no two files share a name', function isSorted() {
  const looseFiles = kitFiles.filter(function isLoose({ fileName, path }) {
    return fileName == path
  })
  const names = kitFiles.map(function readFileName({ fileName }) {
    return fileName
  })
  // The command finds a component by its name alone.
  const repeatedNames = names.filter(function isRepeated(name, position) {
    return names.indexOf(name) != position
  })

  expect(looseFiles).toEqual([])
  expect(repeatedNames).toEqual([])
})

// The last word of a file name says what is inside, such as "toast/places".
// Each of these would be a second word for "places".
const OTHER_WORDS_FOR_PLACES = [
  'place',
  'position',
  'positions',
  'shape',
  'layout',
  'room',
  'edges',
  'pose',
]

// Here such a word belongs to the name of a component, or of what people add.
const NAMES_WITH_SUCH_A_WORD = [
  'chart-shape',
  'finger-room',
  'growing-shape',
  'moving-marker-shape',
  'scroll-fade-edges',
]

test('a file that says where things go ends in "places"', function refusesOtherEndings() {
  const misnamedFiles = kitFiles.filter(function isMisnamed({ fileName }) {
    const [name = ''] = fileName.split('.')
    const [lastWord = ''] = name.split('-').slice(-1)

    // A hook is named after what it does.
    return (
      OTHER_WORDS_FOR_PLACES.includes(lastWord) &&
      name.startsWith('use-') == false &&
      NAMES_WITH_SUCH_A_WORD.includes(name) == false
    )
  })
  const misnamedPaths = misnamedFiles.map(function readPath({ path }) {
    return path
  })

  expect(misnamedPaths).toEqual([])
})

test('every published name leads to a file', function leadsToAFile() {
  // Some names have one file for each platform.
  const publishedPaths = Object.values(packageDetails.exports).flatMap(
    function listTargets(target) {
      if (typeof target == 'string') {
        return [target]
      }

      return Object.values(target)
    },
  )
  const packageFolder = join(kitFolder, '..')

  // One line publishes every icon: "./src/icons/single/*-glyph.tsx".
  const lostPaths = publishedPaths.filter(function isLost(path) {
    return globSync(path, { cwd: packageFolder }).length == 0
  })

  expect(publishedPaths.length).toBeGreaterThan(400)
  expect(lostPaths).toEqual([])
})

test('every file that a license names is there', function namesRealFiles() {
  const packageFolder = join(kitFolder, '..')
  const namedFiles = readdirSync(join(packageFolder, 'licenses'))
    .flatMap(function listWords(fileName) {
      const text = readFileSync(
        join(packageFolder, 'licenses', fileName),
        'utf8',
      )

      return text.replaceAll('\n', ' ').split(' ')
    })
    .filter(function isKitFile(word) {
      return word.startsWith('src/')
    })
  const lostFiles = namedFiles.filter(function isLost(path) {
    return existsSync(join(packageFolder, path)) == false
  })

  expect(namedFiles.length).toBeGreaterThan(2)
  expect(lostFiles).toEqual([])
})
