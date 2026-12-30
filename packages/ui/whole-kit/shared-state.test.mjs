import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { expect, test } from 'vitest'

import { kitFiles, kitFolder } from './kit-files.mjs'

// An app copies one component file, and the package keeps its own copy of it for
// the other components. So what such a file creates exists twice.

// Still create shared state in their own file. Take each off once it is moved.
const SKIPPED_FOR_NOW = ['button', 'select']

const componentList = readFileSync(
  join(kitFolder, 'kit-command/component-list.json'),
  'utf8',
)
const components = JSON.parse(componentList)
const componentNames = components.map(function readName(component) {
  return component.name
})

function dropEnding(path) {
  const folder = dirname(path)
  const [name] = path.slice(folder.length + 1).split('.')

  return join(folder, name)
}

function listImportedPlaces({ path, source }) {
  const importPaths = source
    .split("from '")
    .slice(1)
    .map(function readImportPath(afterFrom) {
      return afterFrom.split("'")[0]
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

function createsSharedState(line) {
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
      const [name] = fileName.split('.')
      const place = dropEnding(path)

      return (
        componentNames.includes(name) &&
        SKIPPED_FOR_NOW.includes(name) == false &&
        importedPlaces.has(place)
      )
    })
    .filter(function hasOwnState({ source }) {
      return source.split('\n').some(createsSharedState)
    })
    .map(function readPath({ path }) {
      return path
    })

  expect(filesWithOwnState).toEqual([])
})
