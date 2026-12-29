// In a browser an app gets react-native-web in the place of React Native. The
// version that Expo 58 brings lacks a few things that the one of the website has.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.mjs'

// Milliseconds. It takes a few seconds, and more on a busy computer.
const READS_EVERY_FILE_WITHIN = 60_000

const require = createRequire(import.meta.url)

function parseCode(fileName, source) {
  return ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest)
}

function listNamesOfExpo58() {
  const indexFile = require.resolve('react-native-web-of-expo-58/dist/index.js')
  const index = parseCode(indexFile, readFileSync(indexFile, 'utf8'))

  return index.statements
    .filter(ts.isExportDeclaration)
    .flatMap(function listExportedNames({ exportClause }) {
      return exportClause.elements.map(function readName({ name }) {
        return name.text
      })
    })
}

// Types are gone before the code runs, so only what is left counts.
function listTakenNames({ fileName, source }) {
  return parseCode(fileName, source)
    .statements.filter(function takesFromReactNative(statement) {
      return (
        ts.isImportDeclaration(statement) &&
        statement.moduleSpecifier.text == 'react-native' &&
        statement.importClause.phaseModifier != ts.SyntaxKind.TypeKeyword
      )
    })
    .flatMap(function listImportedNames({ importClause }) {
      return importClause.namedBindings.elements
        .filter(function isUsedInCode({ isTypeOnly }) {
          return isTypeOnly == false
        })
        .map(function readFirstName({ name, propertyName }) {
          const { text } = propertyName ?? name

          return text
        })
    })
}

test(
  'every component finds what it needs in the browser of an Expo 58 app',
  function fitsExpo58() {
    const namesOfExpo58 = listNamesOfExpo58()
    const missing = kitFiles.flatMap(function listMissing(file) {
      return listTakenNames(file)
        .filter(function isMissing(name) {
          return namesOfExpo58.includes(name) == false
        })
        .map(function writeMissing(name) {
          return `${file.path}: ${name}`
        })
    })

    expect(namesOfExpo58).toContain('Pressable')
    expect(missing).toEqual([])
  },
  READS_EVERY_FILE_WITHIN,
)
