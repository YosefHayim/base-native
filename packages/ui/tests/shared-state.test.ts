import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { expect, test } from 'vitest'

import { type KitFile, kitFiles, kitFolder } from './kit-files.ts'

interface ListedComponent {
  name: string
}

// An app copies one component file, and the package keeps its own copy of it for
// the other components. So what such a file creates exists twice.

const componentList = readFileSync(
  join(kitFolder, '..', 'command', 'component-list.json'),
  'utf8',
)
const components: ListedComponent[] = JSON.parse(componentList)
const componentNames = components.map(function readName(component) {
  return component.name
})

function dropEnding(path: string) {
  const folder = dirname(path)
  const [name = ''] = path.slice(folder.length + 1).split('.')

  return join(folder, name)
}

function listImportedPlaces({ path, source }: KitFile) {
  const importPaths = source
    .split("from '")
    .slice(1)
    .map(function readImportPath(afterFrom) {
      const [importPath = ''] = afterFrom.split("'")

      return importPath
    })

  return importPaths
    .filter(function isRelative(importPath) {
      return importPath.startsWith('.')
    })
    .map(function findPlace(importPath) {
      return join(dirname(path), importPath)
    })
}

const importedPlaces = new Set(kitFiles.flatMap(listImportedPlaces))

function createsSharedState(line: string) {
  if (line.includes('createContext(') || line.includes('createContext<')) {
    return true
  }

  if (line.startsWith('let ') || line.startsWith('export let ')) {
    return true
  }

  const isTopConstant =
    line.startsWith('const ') || line.startsWith('export const ')
  const isCollection = [
    'new Map',
    'new Set',
    'new WeakMap',
    'new WeakSet',
  ].some(function isCreated(creation) {
    return line.includes(creation)
  })

  return isTopConstant && isCollection
}

test('a component file that others import creates no shared state itself', function keepStateApart() {
  const filesWithOwnState = kitFiles
    .filter(function isImportedComponent({ fileName, path }) {
      const [name = ''] = fileName.split('.')
      const place = dropEnding(path)

      return componentNames.includes(name) && importedPlaces.has(place)
    })
    .filter(function hasOwnState({ source }) {
      return source.split('\n').some(createsSharedState)
    })
    .map(function readPath({ path }) {
      return path
    })

  expect(filesWithOwnState).toEqual([])
})
