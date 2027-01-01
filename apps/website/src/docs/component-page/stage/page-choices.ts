import { entrancePresets } from 'touchmade/entrance'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { listPanelSettings } from '@/docs/playground-section/drawing'
import {
  type Playground,
  readControlName,
} from '@/docs/playground-section/playground'
import type {
  Setting,
  SettingKind,
  SettingValues,
} from '@/docs/playground-section/settings'
import { deviceChoices } from './device-choice'
import { type PhoneChoice, phoneChoices } from './phone-choice'
import type { StageView } from './stage-dock'
import type { StageDevice } from './stage-state'

// What somebody chose on a component page. Null is how the page starts.
export interface PageChoices {
  view: StageView | null
  device: StageDevice | null
  phones: PhoneChoice | null
  theme: ThemeMode | null
  isRightToLeft: boolean
  changedValues: SettingValues
}

// As the router reads them, so a name that stands there twice is a list.
interface WordsOfAddress {
  readonly view?: unknown
  readonly device?: unknown
  readonly phones?: unknown
  readonly theme?: unknown
  readonly direction?: unknown
  readonly [settingName: string]: unknown
}

export type AddressWord = readonly [name: string, word: string]

export const noChoices: PageChoices = {
  view: null,
  device: null,
  phones: null,
  theme: null,
  isRightToLeft: false,
  changedValues: {},
}

const PAGE_WORDS = ['device', 'phones', 'theme', 'direction', 'view']
const RIGHT_TO_LEFT = 'rtl'

const views: StageView[] = ['preview', 'code']
const themes: ThemeMode[] = ['light', 'dark']

export function readPageChoices(
  words: WordsOfAddress,
  playground: Playground | null,
): PageChoices {
  return {
    view: pickKnownWord(views, words.view),
    device: pickKnownWord(deviceChoices, words.device),
    phones: pickKnownWord(phoneChoices, words.phones),
    theme: pickKnownWord(themes, words.theme),
    isRightToLeft: words.direction == RIGHT_TO_LEFT,
    changedValues: readChangedValues(words, playground),
  }
}

export function hasChoices(choices: PageChoices) {
  return (
    choices.view != null ||
    choices.device != null ||
    choices.phones != null ||
    choices.theme != null ||
    choices.isRightToLeft ||
    Object.keys(choices.changedValues).length > 0
  )
}

// Null when the device or the phones are always named.
export interface UsualView {
  device: StageDevice | null
  phones: PhoneChoice | null
}

interface PageDefaults extends UsualView {
  // What the example on the stage gives its control.
  exampleValues: SettingValues
}

interface RememberedView {
  firstDevice: StageDevice
  savedDevice: StageDevice | null
  savedPhones: PhoneChoice | null
}

// The device and the phones that need no words in the address, because this
// browser shows them anyway after a reload.
export function findUsualView({
  firstDevice,
  savedDevice,
  savedPhones,
}: RememberedView) {
  const usualView: UsualView = { device: firstDevice, phones: 'both' }

  if (savedDevice != null && savedDevice != firstDevice) {
    usualView.device = null
  }

  if (savedPhones != null && savedPhones != 'both') {
    usualView.phones = null
  }

  return usualView
}

// On a tablet or on the web, nobody sees which phones were chosen.
export function leaveOutDefaults(
  choices: PageChoices,
  { device, phones, exampleValues }: PageDefaults,
): PageChoices {
  let shownPhones: PhoneChoice | null = null

  if (choices.device == 'phone') {
    shownPhones = leaveOut(choices.phones, phones)
  }

  const changedSettings = Object.entries(choices.changedValues)
  const otherValues = changedSettings.filter(function isNotAsInExample([
    settingId,
    settingValue,
  ]) {
    return settingValue != exampleValues[settingId]
  })

  return {
    ...choices,
    view: leaveOut(choices.view, 'preview'),
    device: leaveOut(choices.device, device),
    phones: shownPhones,
    changedValues: Object.fromEntries(otherValues),
  }
}

function leaveOut<Choice>(choice: Choice, usualChoice: Choice) {
  if (choice == usualChoice) {
    return null
  }

  return choice
}

export function writePageChoices(
  choices: PageChoices,
  playground: Playground | null,
): AddressWord[] {
  const words: AddressWord[] = []

  if (choices.device != null) {
    words.push(['device', choices.device])
  }

  if (choices.phones != null) {
    words.push(['phones', choices.phones])
  }

  if (choices.theme != null) {
    words.push(['theme', choices.theme])
  }

  if (choices.isRightToLeft) {
    words.push(['direction', RIGHT_TO_LEFT])
  }

  if (choices.view != null) {
    words.push(['view', choices.view])
  }

  return [...words, ...writeChangedValues(choices.changedValues, playground)]
}

// Every name that this page may write into its address, or take out of it.
export function listAddressNames(playground: Playground | null) {
  const settingNames = listNamedSettings(playground).map(
    function readName(named) {
      return named.addressName
    },
  )

  return [...PAGE_WORDS, ...settingNames]
}

function pickKnownWord<Word extends string>(
  knownWords: readonly Word[],
  word: unknown,
) {
  const knownWord = knownWords.find(function isInAddress(known) {
    return known == word
  })

  return knownWord ?? null
}

interface NamedSetting {
  addressName: string
  setting: Setting
  kind: SettingKind
}

// Words that somebody typed stay on the page. They can be long, or private.
function listNamedSettings(playground: Playground | null): NamedSetting[] {
  if (playground == null) {
    return []
  }

  const controlName = readControlName(playground)
  const namedSettings: NamedSetting[] = []

  for (const setting of listPanelSettings(playground)) {
    const { kind } = setting

    if (kind != null && kind.type != 'words') {
      const addressName = nameInAddress(setting, controlName)

      namedSettings.push({ addressName, setting, kind })
    }
  }

  return namedSettings
}

// "variant", or "TabsList.variant" for a setting of another part.
function nameInAddress({ partName, name }: Setting, controlName: string) {
  if (partName == controlName && PAGE_WORDS.includes(name) == false) {
    return name
  }

  return `${partName}.${name}`
}

function readChangedValues(
  words: WordsOfAddress,
  playground: Playground | null,
): SettingValues {
  const changedValues: Record<string, unknown> = {}

  for (const { addressName, setting, kind } of listNamedSettings(playground)) {
    const word = words[addressName]

    if (typeof word == 'string') {
      const known = readSettingWord(kind, word)

      if (known != null) {
        changedValues[setting.id] = known.settingValue
      }
    }
  }

  return changedValues
}

function writeChangedValues(
  changedValues: SettingValues,
  playground: Playground | null,
) {
  const words: AddressWord[] = []

  for (const { addressName, setting, kind } of listNamedSettings(playground)) {
    if (setting.id in changedValues) {
      const word = writeSettingWord(kind, changedValues[setting.id])

      // Only what the same page can read again.
      if (readSettingWord(kind, word) != null) {
        words.push([addressName, word])
      }
    }
  }

  return words
}

function writeSettingWord(kind: SettingKind, settingValue: unknown) {
  switch (kind.type) {
    case 'examples': {
      const examples = Object.entries(kind.examples)
      const chosenExample = examples.find(function isChosen([, example]) {
        return example == settingValue
      })

      return chosenExample?.[0] ?? ''
    }

    case 'handler':
      return String(settingValue != null)

    default:
      return String(settingValue)
  }
}

// An object, because "nothing" is a value that a setting can have too.
interface KnownValue {
  settingValue: unknown
}

function readSettingWord(kind: SettingKind, word: string): KnownValue | null {
  switch (kind.type) {
    case 'choice':
      return readListedWord(kind.choices, word)

    case 'entrance':
      return readListedWord(entrancePresets, word)

    case 'yes-no':
      return readYesOrNo(word, { yes: true, no: false })

    case 'handler':
      return readYesOrNo(word, { yes: kind.handler, no: undefined })

    case 'number':
      return readNumber(kind, word)

    case 'examples':
      if (Object.keys(kind.examples).includes(word)) {
        return { settingValue: kind.examples[word] }
      }

      return null

    case 'words':
      return null
  }
}

function readListedWord(choices: readonly string[], word: string) {
  if (choices.includes(word)) {
    return { settingValue: word }
  }

  return null
}

interface YesOrNo {
  yes: unknown
  no: unknown
}

function readYesOrNo(word: string, { yes, no }: YesOrNo) {
  switch (word) {
    case 'true':
      return { settingValue: yes }

    case 'false':
      return { settingValue: no }

    default:
      return null
  }
}

type NumberKind = Extract<SettingKind, { type: 'number' }>

function readNumber({ least, most, step }: NumberKind, word: string) {
  const amount = Number(word)
  const isWrittenPlainly = String(amount) == word
  const isInRange = amount >= least && amount <= most
  const isAllowedPart =
    Number.isInteger(amount) || Number.isInteger(step) == false

  if (isWrittenPlainly && isInRange && isAllowedPart) {
    return { settingValue: amount }
  }

  return null
}
