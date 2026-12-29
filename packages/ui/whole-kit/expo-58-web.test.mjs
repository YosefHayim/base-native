// In a browser an app gets react-native-web in the place of React Native. The
// version that Expo 58 brings lacks a few things that the one of the website has.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.mjs'

// Milliseconds. It takes a few seconds, and more on a busy computer.
const READS_EVERY_FILE_WITHIN = 60_000

// It never reads these two, so a screen reader wouldn't hear what is chosen, open
// or set. The aria- props, such as aria-selected, are read everywhere. It also
// ignores accessibilityHint, but React Native has no aria- prop for a hint.
const IGNORED_BY_EXPO_58 = ['accessibilityState', 'accessibilityValue']

// There, a View with the role of a button and aria-disabled can't have the focus.
// These lock while they have it, and their name also says why.
const KEEPS_THE_FOCUS = [
  'buttons/confirm-slider.tsx: accessibilityState',
  'play/pill-pack-blister.tsx: accessibilityState',
  'play/toss-bin.tsx: accessibilityState',
]

// These look disabled and still take a press, which nobody hears there: its
// Pressable says only its own "disabled". The number field and the punch card
// give that one another value, so nobody hears it anywhere.
const PRESSED_WHILE_DISABLED = [
  'buttons/button.tsx',
  'fields/input-group.tsx',
  'fields/number-field.tsx',
  'layout/deep-carousel.tsx',
  'lists-and-tables/category-tree-row.tsx',
  'lists-and-tables/data-table-heading.tsx',
  'maps-and-places/seat-map-seat.tsx',
  'overlays/share-sheet.tsx',
  'play/punch-card.tsx',
]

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

test('a screen reader hears every state in the browser of an Expo 58 app', function saysStatesInExpo58() {
  const silent = kitFiles.flatMap(function listSilentProps({ path, source }) {
    return IGNORED_BY_EXPO_58.filter(function isUsed(prop) {
      return source.includes(prop)
    }).map(function writeSilentProp(prop) {
      return `${path}: ${prop}`
    })
  })

  expect(silent.toSorted()).toEqual(KEEPS_THE_FOCUS)
})

function readPropCode(element, propName, file) {
  const prop = element.attributes.properties.find(function hasName({ name }) {
    return name?.getText(file) == propName
  })

  return prop?.initializer?.expression.getText(file)
}

function isPressedWhileDisabled(element, file) {
  const ariaDisabled = readPropCode(element, 'aria-disabled', file)
  const disabled = readPropCode(element, 'disabled', file)

  if (disabled != undefined) {
    return ariaDisabled != undefined && disabled.includes(ariaDisabled) == false
  }

  // It may also come from a function, as in {...describeRow(row)}.
  const hasSpread = element.attributes.properties.some(ts.isJsxSpreadAttribute)
  const describesDisabled = file.text.includes("'aria-disabled':")

  return ariaDisabled != undefined || (hasSpread && describesDisabled)
}

function hasPressableWhileDisabled({ fileName, source }) {
  if (source.includes('aria-disabled') == false) {
    return false
  }

  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
  )

  function isFound(node) {
    const isPressable =
      ts.isJsxOpeningLikeElement(node) &&
      node.tagName.getText(file) == 'Pressable'

    if (isPressable && isPressedWhileDisabled(node, file)) {
      return true
    }

    return ts.forEachChild(node, isFound) == true
  }

  return isFound(file)
}

test(
  'no other control hides from a screen reader that it is disabled',
  function namesPressedWhileDisabled() {
    const paths = kitFiles
      .filter(hasPressableWhileDisabled)
      .map(function readPath({ path }) {
        return path
      })

    expect(paths.toSorted()).toEqual(PRESSED_WHILE_DISABLED)
  },
  READS_EVERY_FILE_WITHIN,
)
