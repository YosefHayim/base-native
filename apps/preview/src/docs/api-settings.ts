import en from '../en.json'
import { type ApiRow, groupApiRows } from './api-parts'

export type ApiFilter = 'everything' | 'required' | 'options' | 'events'

export interface ApiSetting {
  id: string
  name: string
  // One, or several to choose from.
  kinds: readonly string[]
  isRequired: boolean
  isEvent: boolean
  // As it is written in the notes, or null when they name none.
  defaultValue: string | null
  meaning: string
}

export interface ApiPartSettings {
  partName: string
  settings: ApiSetting[]
}

const CHOICE_SEPARATOR = ' | '
const SENTENCE_END = '. '
const DEFAULT_START = 'Default '
const DESIGN_DEFAULT_START = 'Default: the design, or else '

export function readApiParts(
  controlName: string,
  rows: readonly ApiRow[],
): ApiPartSettings[] {
  const parts = groupApiRows(controlName, rows)

  return parts.map(function readPart(part) {
    const settings = part.rows.map(function read(row) {
      return readSetting(part.partName, row)
    })

    const requiredSettings = settings.filter(function needsValue(setting) {
      return setting.isRequired
    })
    const otherSettings = settings.filter(function canStayOut(setting) {
      return setting.isRequired == false
    })

    return {
      partName: part.partName,
      settings: [...requiredSettings, ...otherSettings],
    }
  })
}

export function matchesFilter(setting: ApiSetting, filter: ApiFilter) {
  switch (filter) {
    case 'everything':
      return true

    case 'required':
      return setting.isRequired

    case 'events':
      return setting.isEvent

    case 'options':
      return setting.isEvent == false && setting.isRequired == false
  }
}

export function mentionsText(setting: ApiSetting, typedText: string) {
  const searchedText = typedText.trim().toLowerCase()
  const kinds = setting.kinds.join(' ')
  const allWords = `${setting.name} ${kinds} ${setting.meaning}`

  return allWords.toLowerCase().includes(searchedText)
}

// The notes hold everything in sentences: "Default md. Icon sizes are square."
function readSetting(partName: string, row: ApiRow): ApiSetting {
  const sentences = row.notes.split(SENTENCE_END)
  const isEvent = row.kind.includes('=>')

  const isRequired = sentences.some(isRequiredSentence)
  const defaultSentence = sentences.find(isDefaultSentence)

  const otherSentences = sentences.filter(function tellsMeaning(sentence) {
    return isRequiredSentence(sentence) == false && sentence != defaultSentence
  })

  if (defaultSentence?.startsWith(DESIGN_DEFAULT_START)) {
    otherSentences.push(en.apiDesignDefault)
  }

  return {
    id: `${partName}:${row.name}:${row.kind}`,
    name: row.name,
    kinds: isEvent ? [row.kind] : row.kind.split(CHOICE_SEPARATOR),
    isRequired,
    isEvent,
    defaultValue: readDefault(defaultSentence),
    meaning: joinSentences(otherSentences),
  }
}

function isRequiredSentence(sentence: string) {
  return sentence == 'Required' || sentence == 'Required.'
}

// "Default 24, or the height" says more than a value, so it stays a sentence.
function isDefaultSentence(sentence: string) {
  if (sentence.startsWith(DESIGN_DEFAULT_START)) {
    return true
  }

  return sentence.startsWith(DEFAULT_START) && sentence.includes(',') == false
}

function readDefault(sentence: string | undefined) {
  if (sentence == null) {
    return null
  }

  const writtenDefault = sentence
    .replace(DESIGN_DEFAULT_START, '')
    .replace(DEFAULT_START, '')

  if (writtenDefault.endsWith('.')) {
    return writtenDefault.slice(0, -1)
  }

  return writtenDefault
}

function joinSentences(sentences: readonly string[]) {
  const finishedSentences = sentences.map(function finish(sentence) {
    if (sentence == '' || sentence.endsWith('.')) {
      return sentence
    }

    return `${sentence}.`
  })

  return finishedSentences.join(' ')
}
