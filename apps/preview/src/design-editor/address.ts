import { entrancePresets } from 'touchmade/entrance'

import { readBrand } from './brand-text'
import {
  colorModeChoices,
  cornersChoices,
  type DesignSettings,
  defaultSettings,
  densityChoices,
  fontChoices,
  languageChoices,
  numbersChoices,
  peopleChoices,
  selectionChoices,
  shadowsChoices,
  speedChoices,
  vibrationChoices,
} from './settings'

// The same name twice in an address arrives as a list.
type AddressWord = string | string[] | undefined

export interface DesignAddress {
  brand?: AddressWord
  corners?: AddressWord
  density?: AddressWord
  mode?: AddressWord
  font?: AddressWord
  shadows?: AddressWord
  people?: AddressWord
  entrance?: AddressWord
  numbers?: AddressWord
  selection?: AddressWord
  speed?: AddressWord
  language?: AddressWord
  vibration?: AddressWord
}

interface ChoiceInAddress<Choice> {
  word: AddressWord
  choices: readonly Choice[]
  otherwise: Choice
}

export function readDesignAddress(address: DesignAddress): DesignSettings {
  const usual = defaultSettings
  let { brand } = usual

  if (typeof address.brand == 'string') {
    brand = readBrand(address.brand)
  }

  return {
    brand,
    corners: readChoice({
      word: address.corners,
      choices: cornersChoices,
      otherwise: usual.corners,
    }),
    density: readChoice({
      word: address.density,
      choices: densityChoices,
      otherwise: usual.density,
    }),
    colorMode: readChoice({
      word: address.mode,
      choices: colorModeChoices,
      otherwise: usual.colorMode,
    }),
    font: readChoice({
      word: address.font,
      choices: fontChoices,
      otherwise: usual.font,
    }),
    shadows: readChoice({
      word: address.shadows,
      choices: shadowsChoices,
      otherwise: usual.shadows,
    }),
    people: readChoice({
      word: address.people,
      choices: peopleChoices,
      otherwise: usual.people,
    }),
    entrance: readChoice({
      word: address.entrance,
      choices: entrancePresets,
      otherwise: usual.entrance,
    }),
    numbers: readChoice({
      word: address.numbers,
      choices: numbersChoices,
      otherwise: usual.numbers,
    }),
    selection: readChoice({
      word: address.selection,
      choices: selectionChoices,
      otherwise: usual.selection,
    }),
    speed: readChoice({
      word: address.speed,
      choices: speedChoices,
      otherwise: usual.speed,
    }),
    language: readChoice({
      word: address.language,
      choices: languageChoices,
      otherwise: usual.language,
    }),
    vibration: readChoice({
      word: address.vibration,
      choices: vibrationChoices,
      otherwise: usual.vibration,
    }),
  }
}

function readChoice<Choice extends string>({
  word,
  choices,
  otherwise,
}: ChoiceInAddress<Choice>): Choice {
  const choiceInAddress = choices.find(function isInAddress(choice) {
    return choice == word
  })

  return choiceInAddress ?? otherwise
}

// An undefined word leaves the address, so the default design has a plain one.
export function writeDesignAddress(settings: DesignSettings) {
  const address: Record<keyof DesignAddress, string | undefined> = {
    brand: settings.brand?.slice(1),
    corners: leaveOutDefault(settings, 'corners'),
    density: leaveOutDefault(settings, 'density'),
    mode: leaveOutDefault(settings, 'colorMode'),
    font: leaveOutDefault(settings, 'font'),
    shadows: leaveOutDefault(settings, 'shadows'),
    people: leaveOutDefault(settings, 'people'),
    entrance: leaveOutDefault(settings, 'entrance'),
    numbers: leaveOutDefault(settings, 'numbers'),
    selection: leaveOutDefault(settings, 'selection'),
    speed: leaveOutDefault(settings, 'speed'),
    language: leaveOutDefault(settings, 'language'),
    vibration: leaveOutDefault(settings, 'vibration'),
  }

  return address
}

function leaveOutDefault(
  settings: DesignSettings,
  settingName: Exclude<keyof DesignSettings, 'brand'>,
): string | undefined {
  if (settings[settingName] == defaultSettings[settingName]) {
    return undefined
  }

  return settings[settingName]
}
