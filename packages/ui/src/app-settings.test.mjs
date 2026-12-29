import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const folder = fileURLToPath(new URL('.', import.meta.url))

const WRITING_PARTS = ['Text', 'TextInput']

const FILES_THAT_MAY_TAKE_TEXT_FROM_THE_PHONE = [
  // The one place that gives both of them the font of the app.
  'text.tsx',
  // These only ask which field has the keyboard.
  'keyboard-form-top.ts',
  'sheet-body.tsx',
]

const WAYS_TO_CHOOSE_A_MOVEMENT = [
  "entrance = '",
  "entrance ?? '",
  "numberEffect = '",
  "numberEffect ?? '",
  "ownNumberEffect ?? '",
  ' effect="',
]

const CONTROLS_WITH_THEIR_OWN_MOVEMENT = [
  // Draws the fade that the app or the control asked for.
  'moving-number-piece.tsx',
  // Rolling is what this control is for, not a way to show a number.
  'number-ticker.tsx',
]

// The control hands these the language of the app.
const FILES_THAT_ARE_HANDED_A_LANGUAGE = [
  'calendar-words.ts',
  'chart-share.ts',
  'data-table-toolbar.tsx',
  'date-picker-rules.ts',
  'event-calendar-words.ts',
  'money-field-rules.ts',
  'money-text.ts',
  'month-picker-words.ts',
  'notifications-rules.ts',
  'number-field-rules.ts',
  'paywall-payment-line.tsx',
  'project-timeline-words.ts',
  'time-slots-rules.ts',
  'valid-days.ts',
  'video-feed-clip.tsx',
  'video-feed-rules.ts',
  'weekly-hours-words.ts',
]

const FORMATS_WITHOUT_A_LANGUAGE = [
  "'en-US'",
  'DateTimeFormat()',
  'DateTimeFormat(undefined',
  'NumberFormat()',
  'NumberFormat(undefined',
  'toLocaleString()',
  'toLocaleDateString()',
  'toLocaleTimeString()',
]

const FILES_THAT_ASK_THE_PHONE_FOR_ITS_LANGUAGE = [
  // A list of languages, and English (US) is one of them.
  'language-picker-names.ts',
  // Offers the language of the phone first.
  'language-picker.tsx',
  // What a page is built with before a phone or a browser has answered.
  'locale.ts',
  // Only without a language of the app.
  'time-picker-words.ts',
  // Counts the hours of another time zone, which nobody reads in this form.
  'time-slots-rules.ts',
]

const kitFiles = readdirSync(folder)
  .filter(function isShipped(fileName) {
    const isCode = fileName.endsWith('.ts') || fileName.endsWith('.tsx')

    return isCode && fileName.includes('.test.') == false
  })
  .map(function readFile(fileName) {
    return {
      fileName,
      source: readFileSync(`${folder}${fileName}`, 'utf8'),
    }
  })

function listImportedNames(importLines) {
  const names = importLines.slice(importLines.lastIndexOf('{') + 1)

  return names.split(',').map(function forgetTheNewName(name) {
    return name.replace('}', '').trim().split(' ')[0]
  })
}

function takesTextFromThePhone({ source }) {
  if (source.includes('<Animated.Text')) {
    return true
  }

  // Every part but the last one ends with the names of an import.
  const importsFromThePhone = source.split("from 'react-native'\n").slice(0, -1)

  return importsFromThePhone
    .flatMap(listImportedNames)
    .some(function writes(name) {
      return WRITING_PARTS.includes(name)
    })
}

function choosesItsOwnMovement({ source }) {
  return WAYS_TO_CHOOSE_A_MOVEMENT.some(function isUsed(way) {
    return source.includes(way)
  })
}

function writesDatesOrNumbers({ source }) {
  return (
    source.includes('Intl.DateTimeFormat(') ||
    source.includes('Intl.NumberFormat(') ||
    source.includes('.toLocaleString(') ||
    source.includes('.toLocaleDateString(') ||
    source.includes('.toLocaleTimeString(')
  )
}

function asksForTheLanguage({ source }) {
  return source.includes('useLocale(') || source.includes('useLanguage(')
}

function formatsWithoutALanguage({ source }) {
  return FORMATS_WITHOUT_A_LANGUAGE.some(function isUsed(format) {
    return source.includes(format)
  })
}

function readName({ fileName }) {
  return fileName
}

test('every text and field is written in the font of the app', function usesTheFont() {
  const files = kitFiles.filter(takesTextFromThePhone).map(readName)

  expect(files).toEqual(FILES_THAT_MAY_TAKE_TEXT_FROM_THE_PHONE.toSorted())
})

test('no control chooses how it enters or how its number moves', function followsTheMotion() {
  const files = kitFiles.filter(choosesItsOwnMovement).map(readName)

  expect(files).toEqual(CONTROLS_WITH_THEIR_OWN_MOVEMENT)
})

test('dates and numbers are written in the language of the app', function usesTheLanguage() {
  const filesThatNeverAsk = kitFiles
    .filter(function neverAsks(file) {
      return writesDatesOrNumbers(file) && asksForTheLanguage(file) == false
    })
    .map(readName)

  const filesWithoutALanguage = kitFiles
    .filter(formatsWithoutALanguage)
    .map(readName)

  expect(filesThatNeverAsk).toEqual(FILES_THAT_ARE_HANDED_A_LANGUAGE)
  expect(filesWithoutALanguage).toEqual(
    FILES_THAT_ASK_THE_PHONE_FOR_ITS_LANGUAGE,
  )
})
