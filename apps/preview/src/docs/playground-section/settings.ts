import { entrancePresets } from 'base-native/entrance'

import type { ApiRow } from '../api-parts'

export type SettingKind =
  | { type: 'choice'; choices: readonly string[] }
  | { type: 'entrance' }
  | { type: 'yes-no' }
  | { type: 'words' }
  | { type: 'number'; least: number; most: number; step: number }
  // Named values that nobody can type, such as what the app answers.
  | { type: 'examples'; examples: Readonly<Record<string, unknown>> }
  // A button that only shows when the app gives its handler.
  | { type: 'handler'; handler: () => void }

export interface Setting {
  id: string
  partName: string
  name: string
  label: string
  kind: SettingKind | null
  isRequired: boolean
  defaultValue: unknown
}

interface SettingsSource {
  controlName: string
  apiRows: readonly ApiRow[]
  kinds?: Readonly<Partial<Record<string, SettingKind>>>
}

// The key is the setting's id: "TabsList variant".
export type SettingValues = Readonly<Record<string, unknown>>

interface MountedDrawing {
  settings: readonly Setting[]
  values: SettingValues
  startCount: number
}

const CHOICE_SEPARATOR = ' | '
const TYPE_NAMES = ['string', 'number', 'boolean', 'null', 'undefined']
const LOWERCASE_LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const DEFAULT_WORD = 'Default '
const DESIGN_DEFAULT_WORDS = 'Default: the design, or else '
const USUAL_NUMBERS = { type: 'number', least: 0, most: 100, step: 1 } as const

export function createSettingId(partName: string, settingName: string) {
  return `${partName} ${settingName}`
}

// A control reads these settings once, so it starts over when one changes.
export function writeMountKey({
  settings,
  values,
  startCount,
}: MountedDrawing) {
  const readOnceSettings = settings.filter(function isReadOnce(setting) {
    return isEntrance(setting) || setting.name.startsWith('default')
  })

  const readOnceValues = readOnceSettings.map(function readValue(setting) {
    return values[setting.id]
  })

  return JSON.stringify([startCount, readOnceValues])
}

export function isEntrance(setting: Setting) {
  return setting.kind?.type == 'entrance'
}

export function readSettings({
  controlName,
  apiRows,
  kinds = {},
}: SettingsSource): Setting[] {
  const settings = new Map<string, Setting>()
  const kindsByPart: Record<string, typeof kinds> = { [controlName]: kinds }

  for (const row of apiRows) {
    const words = row.name.split(' ')
    const name = words.at(-1) ?? row.name
    const partName = words.slice(0, -1).join(' ') || controlName
    const id = createSettingId(partName, name)
    const knownSetting = settings.get(id)
    const kindsOfPart = kindsByPart[partName] ?? {}

    if (knownSetting != null) {
      const joinedKind = joinChoices(knownSetting.kind, readKind(row.kind))

      settings.set(id, { ...knownSetting, kind: joinedKind })

      continue
    }

    const kind = kindsOfPart[name] ?? readKind(row.kind)

    settings.set(id, {
      id,
      partName,
      name,
      label: writeLabel(id, name, partName == controlName),
      kind,
      isRequired: row.notes.includes('Required'),
      defaultValue: readDefault(kind, row.notes),
    })
  }

  return [...settings.values()]
}

// Two parts can both have a size, so another part's setting names its part.
function writeLabel(id: string, name: string, isOfTheControl: boolean) {
  if (isOfTheControl) {
    return name
  }

  return id
}

function readKind(writtenKind: string): SettingKind | null {
  if (writtenKind == 'boolean') {
    return { type: 'yes-no' }
  }

  if (writtenKind == 'string') {
    return { type: 'words' }
  }

  if (writtenKind == 'number') {
    return USUAL_NUMBERS
  }

  if (writtenKind == 'EntrancePreset') {
    return { type: 'entrance' }
  }

  const choices = writtenKind.split(CHOICE_SEPARATOR)

  if (choices.length > 1 && choices.every(isPlainChoice)) {
    return { type: 'choice', choices }
  }

  return null
}

function isPlainChoice(choice: string) {
  const firstLetter = choice.charAt(0)
  const startsLikeAChoice = LOWERCASE_LETTERS.includes(firstLetter)
  const isOneWord = choice.includes(' ') == false
  const isTypeName = TYPE_NAMES.includes(choice)

  return startsLikeAChoice && isOneWord && isTypeName == false
}

// A long list of choices is written over several rows with the same name.
function joinChoices(
  knownKind: SettingKind | null,
  nextKind: SettingKind | null,
): SettingKind | null {
  if (knownKind?.type == 'choice' && nextKind?.type == 'choice') {
    const choices = [...knownKind.choices, ...nextKind.choices]

    return { type: 'choice', choices }
  }

  return knownKind
}

function readDefault(kind: SettingKind | null, notes: string): unknown {
  const writtenDefault = readWrittenDefault(notes)

  switch (kind?.type) {
    case 'yes-no':
      return writtenDefault == 'true' || notes.includes('On by default')

    case 'number':
      return readNumberDefault(writtenDefault)

    case 'choice':
      return readChoiceDefault(kind.choices, writtenDefault)

    case 'entrance':
      return readChoiceDefault(entrancePresets, writtenDefault)

    // Notes on words often name another setting: "Default proofLabel."
    default:
      return undefined
  }
}

// "Default medium. Icon sizes are square.", "Default 24, or the height." and
// "Default: the design, or else rise."
function readWrittenDefault(notes: string): string | undefined {
  const sentences = notes
    .replace(DESIGN_DEFAULT_WORDS, DEFAULT_WORD)
    .split('. ')

  const defaultSentence = sentences.find(function namesTheDefault(sentence) {
    return sentence.startsWith(DEFAULT_WORD)
  })

  if (defaultSentence == null) {
    return undefined
  }

  const [writtenDefault = ''] = defaultSentence
    .slice(DEFAULT_WORD.length)
    .split(',')

  if (writtenDefault.endsWith('.')) {
    return writtenDefault.slice(0, -1)
  }

  return writtenDefault
}

function readNumberDefault(writtenDefault: string | undefined) {
  const amount = Number(writtenDefault)

  if (Number.isFinite(amount)) {
    return amount
  }

  return undefined
}

function readChoiceDefault(
  choices: readonly string[],
  writtenDefault: string | undefined,
) {
  if (writtenDefault != null && choices.includes(writtenDefault)) {
    return writtenDefault
  }

  return choices.find(function isNamedDefault(choice) {
    return choice == 'default'
  })
}
