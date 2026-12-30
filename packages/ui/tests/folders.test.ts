import { existsSync, globSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import ts from 'typescript'
import { expect, test } from 'vitest'

import packageDetails from '../package.json'
import { kitFiles, kitFolder } from './kit-files.ts'

function readImportPlaces(settingsFile: string) {
  const settingsPath = fileURLToPath(new URL(settingsFile, import.meta.url))
  // These settings have comments, which TypeScript can read and JSON cannot.
  const settings = ts.readConfigFile(settingsPath, ts.sys.readFile)

  return settings.config.compilerOptions.paths['touchmade/*'].toSorted()
}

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

test('the website and a kit find the files of every folder', function findsFolders() {
  const folders = kitFiles.map(function readFolder({ path }) {
    return dirname(path)
  })
  const placesInTheKit = [
    // The start of a whole app is touchmade/kit/kit-app, with its folder.
    'src/*',
    ...[...new Set(folders)].map(function writePlace(folder) {
      return `src/${folder}/*`
    }),
  ].toSorted()

  expect(readImportPlaces('../tsconfig.json')).toEqual(
    placesInTheKit.map(function fromTheKit(place) {
      return `./${place}`
    }),
  )
  expect(readImportPlaces('../../../apps/preview/tsconfig.json')).toEqual(
    placesInTheKit.map(function fromTheWebsite(place) {
      return `../../packages/ui/${place}`
    }),
  )
})
