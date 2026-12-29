import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'
import { expect, test } from 'vitest'

const folder = fileURLToPath(new URL('.', import.meta.url))

const WHY_LINE =
  "// The app's list of words knows the words of the controls it uses, and no others."

const LANGUAGE_FILE = 'language.ts'

// Milliseconds. It takes one second, and more on a busy computer.
const READS_EVERY_FILE_WITHIN = 30_000

// Names of countries, brands, emoji, and of the parts that a picture is drawn
// from. They are no words of a control. What a store writes on its badge is its
// own mark, and `eyebrow` and `storeName` replace it.
const FILES_WITH_NAMES = [
  'avatar-animals-parts.ts',
  'avatar-forms-choices.ts',
  'avatar-signals.tsx',
  'avatar-worlds-scene.ts',
  'brand-icon-registry.ts',
  'chart-swatch.tsx',
  'emoji-picker-data.ts',
  'icon-shapes.ts',
  'language-picker-names.ts',
  'markdown-code.ts',
  'mobile-app-store-registry.ts',
  'one-line-hand.ts',
  'phone-field-countries.ts',
]

// Keys on a keyboard, fonts, and places for a growing picture.
const TEXTS_FOR_THE_CODE = [
  'Arrow',
  'Backspace',
  'Delete',
  'End',
  'Enter',
  'Escape',
  'Home',
  'Page',
  'Tab',
  'Georgia',
  'Menlo',
  'System',
  'bottom left',
  'left center',
  'left top',
  'right center',
  'right top',
  'top center',
  'top left',
  'top right',
]

const STARTS_OF_STYLES = ['inset ', 'linear-gradient(', '0 auto ']

const kitFiles = readdirSync(folder)
  .filter(function isShipped(fileName) {
    const isCode = fileName.endsWith('.ts') || fileName.endsWith('.tsx')

    return isCode && fileName.includes('.test.') == false
  })
  .map(function readFile(fileName) {
    return { fileName, source: readFileSync(`${folder}${fileName}`, 'utf8') }
  })

const filesWithWords = kitFiles.filter(function declaresWords({ source }) {
  return source.includes("declare module './language'")
})

// The line inside the declaration, such as "    multiSelect: MultiSelectWords".
function readControlKey({ source }) {
  const [, afterStart] = source.split('interface WordsOfControls {\n')
  const [key] = afterStart.trim().split(':')

  return key
}

// audio-player.tsx and audio-player-words.ts both belong to audioPlayer.
function writeControlKey(fileName) {
  const [name] = fileName.split('.')
  const [control] = name.split('-words')
  const [first, ...others] = control.split('-')

  const capitals = others.map(function writeWithCapital(part) {
    return `${part.charAt(0).toUpperCase()}${part.slice(1)}`
  })

  return [first, ...capitals].join('')
}

function parse({ fileName, source }) {
  return ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
}

function isEnglishList(node) {
  return (
    ts.isVariableDeclaration(node) && node.name.getText().startsWith('english')
  )
}

// Types, imports, and errors and warnings for developers.
function isForTheCode(node) {
  return (
    ts.isTypeNode(node) ||
    ts.isInterfaceDeclaration(node) ||
    ts.isTypeAliasDeclaration(node) ||
    ts.isImportDeclaration(node) ||
    ts.isExportDeclaration(node) ||
    (ts.isNewExpression(node) && node.expression.getText().includes('Error')) ||
    (ts.isCallExpression(node) &&
      node.expression.getText().startsWith('mistakes'))
  )
}

function readText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text.trim()
  }

  if (ts.isJsxText(node)) {
    return node.text.trim()
  }

  if (ts.isTemplateExpression(node)) {
    const parts = node.templateSpans.map(function readPart(span) {
      return span.literal.text
    })

    return [node.head.text, ...parts].join('…').trim()
  }

  return ''
}

function isLetter(sign) {
  return sign.toLowerCase() != sign.toUpperCase()
}

function isLowerCaseWord(word) {
  const letters = [...word]

  return (
    letters.length > 1 && letters.every(isLetter) && word == word.toLowerCase()
  )
}

// "Close", "not yet" and "… left" are words. "space-between" and "row …" are not.
function looksLikeWords(text) {
  const [first = ''] = text.split(' ')
  const firstLetter = first.charAt(0)
  const plainWords = text.split(' ').filter(isLowerCaseWord)

  const startsLikeASentence =
    isLetter(firstLetter) &&
    firstLetter == firstLetter.toUpperCase() &&
    isLowerCaseWord(first.slice(1))

  if (startsLikeASentence) {
    return true
  }

  if (text.startsWith('…')) {
    return plainWords.length > 0
  }

  return text.includes('…') == false && plainWords.length > 1
}

function isStyle(text) {
  return STARTS_OF_STYLES.some(function isItsStart(start) {
    return text.startsWith(start)
  })
}

function listFixedWords(file) {
  const fixedWords = []

  function visit(node) {
    if (isForTheCode(node) || isEnglishList(node)) {
      return
    }

    const text = readText(node)
    const isKnown = TEXTS_FOR_THE_CODE.includes(text) || isStyle(text)

    if (looksLikeWords(text) && isKnown == false) {
      fixedWords.push(`${file.fileName}: ${text}`)
    }

    ts.forEachChild(node, visit)
  }

  visit(parse(file))

  return fixedWords
}

function listKeysOfEnglishList(file) {
  const keys = []

  function visit(node) {
    if (isEnglishList(node) && ts.isObjectLiteralExpression(node.initializer)) {
      for (const property of node.initializer.properties) {
        keys.push(property.name?.getText() ?? property.getText())
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(parse(file))

  return keys
}

test('every control names its group of words after itself', function namesTheGroup() {
  for (const file of filesWithWords) {
    expect(readControlKey(file)).toBe(writeControlKey(file.fileName))
    expect(file.source).toContain(`${WHY_LINE}\ndeclare module './language'`)
  }
})

test('a shared word is written once', function writesSharedWordsOnce() {
  const languageFile = kitFiles.find(function holdsSharedWords({ fileName }) {
    return fileName == LANGUAGE_FILE
  })
  const sharedKeys = listKeysOfEnglishList(languageFile)

  const repeatedWords = filesWithWords.flatMap(function listRepeated(file) {
    return listKeysOfEnglishList(file)
      .filter(function isShared(key) {
        return sharedKeys.includes(key)
      })
      .map(function addFile(key) {
        return `${file.fileName}: ${key}`
      })
  })

  expect(sharedKeys).toContain('close')
  expect(repeatedWords).toEqual([])
})

test(
  'no control has an English word that an app cannot translate',
  function hasNoFixedWords() {
    const fixedWords = kitFiles
      .filter(function mayHoldWords({ fileName }) {
        return FILES_WITH_NAMES.includes(fileName) == false
      })
      .flatMap(listFixedWords)

    expect(fixedWords).toEqual([])
  },
  READS_EVERY_FILE_WITHIN,
)
