import { kitChoices } from 'touchmade/kit-command/kit-choices.mjs'
import {
  type KitSettings,
  readKitCode,
  writeKitCode,
} from 'touchmade/kit-command/kit-code.mjs'
import { readNewNames } from 'touchmade/renamed-components.mjs'

import {
  type DesignAddress,
  readDesignAddress,
  writeDesignAddress,
} from '@/design-editor/address'
import type { DesignSettings } from '@/design-editor/settings'

import { basicPicks } from './starting-sets'

export interface AppKit {
  settings: DesignSettings
  // The names of components and screens, such as button and cart-screen.
  picks: readonly string[]
}

export interface KitAddress extends DesignAddress {
  picks?: string | string[] | undefined
  // A code from the page or from the README of an app.
  kit?: string | string[] | undefined
}

// The kit in an address, and why its code can't be read, if it can't.
export function readKitAddress(address: KitAddress) {
  if (typeof address.kit == 'string') {
    const { kit, problem } = readKitCode(address.kit)

    if (kit != null) {
      return { kit: { ...kit, settings: readSettings(kit.settings) }, problem }
    }

    // Nobody should take the basics for the kit of a broken code.
    return { kit: { ...readKitWords(address), picks: [] }, problem }
  }

  return { kit: readKitWords(address), problem: null }
}

function readKitWords(address: KitAddress): AppKit {
  return {
    settings: readDesignAddress(address),
    picks: readPicks(address.picks),
  }
}

// The code only knows words, and the address has the checks for them.
function readSettings({ brand, colorMode, ...otherSettings }: KitSettings) {
  return readDesignAddress({
    ...otherSettings,
    brand: brand ?? undefined,
    mode: colorMode,
  })
}

function readPicks(words: KitAddress['picks']): string[] {
  // A first visitor sees an app instead of an empty phone.
  if (typeof words != 'string') {
    return [...basicPicks]
  }

  const names = readNewNames(words.split(NAME_SEPARATOR))

  return names.filter(function isKnown(name) {
    return kitChoices.includes(name) && name.includes(':') == false
  })
}

// An undefined word leaves the address, so the first kit has a plain one.
export function writeKitAddress({ settings, picks }: AppKit) {
  let pickedNames: string | undefined = picks.join(NAME_SEPARATOR)

  if (picks.length == 0) {
    pickedNames = NOTHING_PICKED
  }

  if (pickedNames == basicPicks.join(NAME_SEPARATOR)) {
    pickedNames = undefined
  }

  return {
    ...writeDesignAddress(settings),
    picks: pickedNames,
    kit: undefined,
  }
}

export function writeCode({ settings, picks }: AppKit) {
  return writeKitCode({ settings: { ...settings }, picks })
}

// It stays as it is in an address, and no name has one.
const NAME_SEPARATOR = '.'

const NOTHING_PICKED = 'none'
