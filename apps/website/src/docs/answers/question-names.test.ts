import ts from 'typescript'
import { describe, expect, test } from 'vitest'

import { catalogueEntries } from '@/docs/catalogue/catalogue'
import { appFolder } from '@/docs/checks/list-type-problems'
import { readAnswerPieces } from './answer-pieces'
import { listAskedComponents } from './asked-components'
import type { Question } from './component-answers'

const ADD_COMMAND = 'npx touchmade add '

// Names in an answer that come from React Native or Expo.
const NAMES_FROM_OUTSIDE: readonly string[] = [
  'enableTorch',
  'expo-camera',
  'expo-haptics',
  'react-native-svg',
]

const kitFolder = `${appFolder}/../../packages/ui/src`
const asked = listAskedComponents()
const kitNames = listKitNames()

// Every name that is written somewhere in the code of the package.
function listNames(code: string) {
  const names: string[] = []
  const sourceFile = ts.createSourceFile(
    'names.tsx',
    code,
    ts.ScriptTarget.Latest,
  )

  function collect(node: ts.Node) {
    if (ts.isIdentifier(node)) {
      names.push(node.text)
    }

    ts.forEachChild(node, collect)
  }

  collect(sourceFile)

  return names
}

function listKitNames() {
  const filePaths = ts.sys.readDirectory(kitFolder, ['.ts', '.tsx'])
  const names = filePaths.flatMap(function listNamesOfFile(filePath) {
    return listNames(ts.sys.readFile(filePath) ?? '')
  })

  return new Set(names)
}

// The names between two ` in an answer that are not links to another page.
function listCodeNames({ answer, links }: Question) {
  return readAnswerPieces(answer, links ?? {})
    .filter(function isCode(piece) {
      return piece.kind == 'code'
    })
    .map(function readWords(piece) {
      return piece.words
    })
}

function isKnownName(written: string) {
  // Of a prop written with its value, such as clock={24}, the prop has to exist.
  const [namedPart = ''] = written.split('=')

  if (NAMES_FROM_OUTSIDE.includes(namedPart)) {
    return true
  }

  const names = listNames(namedPart)

  return (
    names.length > 0 &&
    names.every(function isInKit(name) {
      return kitNames.has(name)
    })
  )
}

function namesOnlyWhatExists() {
  const unknownNames: string[] = []

  for (const { name, questions } of asked) {
    const codeNames = questions.flatMap(listCodeNames)
    const otherNames = codeNames.filter(function isNotCommand(codeName) {
      return codeName.startsWith(ADD_COMMAND) == false
    })

    for (const codeName of otherNames) {
      if (isKnownName(codeName) == false) {
        unknownNames.push(`${name}: ${codeName}`)
      }
    }
  }

  expect(unknownNames).toEqual([])
}

function addsOnlyRealComponents() {
  const written = ts.sys.readFile(`${kitFolder}/../package.json`) ?? '{}'
  const kitPackage: { exports: Record<string, unknown> } = JSON.parse(written)
  const importableNames = Object.keys(kitPackage.exports)

  for (const { questions } of asked) {
    for (const { answer } of questions) {
      const [, ...textsAfterCommand] = answer.split(ADD_COMMAND)

      for (const textAfterCommand of textsAfterCommand) {
        const [componentName] = textAfterCommand.split('`')

        expect(importableNames).toContain(`./${componentName}`)
      }
    }
  }
}

function linksToRealPages() {
  const componentPaths = catalogueEntries.map(function readPath(entry): string {
    return entry.href
  })

  for (const { name, questions } of asked) {
    for (const { answer, links = {} } of questions) {
      const pieces = readAnswerPieces(answer, links)
      const linkedNames = pieces
        .filter(function isLink(piece) {
          return piece.kind == 'link'
        })
        .map(function readWords(piece) {
          return piece.words
        })

      expect(linkedNames, name).toEqual(Object.keys(links))

      for (const address of Object.values(links)) {
        expect(componentPaths, name).toContain(address)
      }
    }
  }
}

function describeNames() {
  test('every prop and part that an answer names exists', namesOnlyWhatExists)
  test(
    'every command in an answer adds a component we have',
    addsOnlyRealComponents,
  )
  test('every link in an answer leads to a component we have', linksToRealPages)
}

describe('what an answer about a component names', describeNames)
