import { type ApiRow, groupApiRows } from './api-parts'

export type ApiFilter = 'everything' | 'required' | 'options' | 'events'

export interface ApiSetting {
  id: string
  name: string
  // One, or several to choose from.
  kinds: readonly string[]
  isRequired: boolean
  isEvent: boolean
  defaultValue: string | undefined
  meaning: string
}

export interface ApiPartSettings {
  partName: string
  settings: ApiSetting[]
}

const CHOICE_SEPARATOR = ' | '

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

function readSetting(partName: string, row: ApiRow): ApiSetting {
  const isEvent = row.kind.includes('=>')

  return {
    id: `${partName}:${row.name}:${row.kind}`,
    name: row.name,
    kinds: isEvent ? [row.kind] : row.kind.split(CHOICE_SEPARATOR),
    isRequired: row.isRequired,
    isEvent,
    defaultValue: row.defaultValue,
    meaning: row.notes,
  }
}
