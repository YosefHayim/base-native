import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

import packageDetails from '../package.json'
import { kitFiles, kitFolder } from './kit-files.mjs'

const websiteSettings = new URL(
  '../../../apps/preview/tsconfig.json',
  import.meta.url,
)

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
  const publishedPaths = Object.values(packageDetails.exports)
  const lostPaths = publishedPaths.filter(function isLost(path) {
    return existsSync(join(kitFolder, '..', path)) == false
  })

  expect(publishedPaths.length).toBeGreaterThan(400)
  expect(lostPaths).toEqual([])
})

test('the website finds the files of every folder', function findsFolders() {
  const settings = JSON.parse(readFileSync(websiteSettings, 'utf8'))
  const folders = kitFiles.map(function readFolder({ path }) {
    return path.split('/')[0]
  })
  const expectedPaths = [...new Set(folders)].map(function writePath(folder) {
    return `../../packages/ui/src/${folder}/*`
  })

  expect(settings.compilerOptions.paths['touchmade/*'].toSorted()).toEqual(
    expectedPaths.toSorted(),
  )
})
