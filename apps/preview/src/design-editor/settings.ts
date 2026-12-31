import {
  type ColorMode,
  type Corners,
  createDesign,
  type Density,
  type DesignChoices,
  type DesignMotion,
  type MotionSpeed,
  type SelectionMotion,
  type Shadows,
} from 'touchmade/design'
import type { EntrancePreset } from 'touchmade/entrance'
import type { NumberEffect } from 'touchmade/parts/moving-number'
import { cutPeople } from 'touchmade/people-cut'
import { inkPeople } from 'touchmade/people-ink'
import type { PeopleLook } from 'touchmade/people-look'
import { softPeople } from 'touchmade/people-soft'

import type { EditorLanguage } from './languages'

// Two fonts that every computer has, so the page has nothing to load.
export type EditorFont = 'phone' | 'Georgia' | 'Courier New'
export type EditorVibration = 'off' | 'on'
// Usual leaves it to each control: a poll counts and a stepper stands still.
export type EditorNumbers = 'usual' | NumberEffect
export type EditorPeople = 'soft' | 'cut' | 'ink'

export interface DesignSettings {
  // Without a brand the kit is black on light and white on dark.
  brand: string | null
  corners: Corners
  density: Density
  colorMode: ColorMode
  font: EditorFont
  shadows: Shadows
  people: EditorPeople
  entrance: EntrancePreset
  numbers: EditorNumbers
  selection: SelectionMotion
  speed: MotionSpeed
  language: EditorLanguage
  vibration: EditorVibration
}

export const defaultSettings: DesignSettings = {
  brand: null,
  corners: 'soft',
  density: 'regular',
  colorMode: 'system',
  font: 'phone',
  shadows: 'soft',
  people: 'soft',
  entrance: 'rise',
  numbers: 'usual',
  selection: 'liquid',
  speed: 'normal',
  language: 'english',
  vibration: 'off',
}

export const cornersChoices: readonly Corners[] = ['square', 'soft', 'round']
export const densityChoices: readonly Density[] = [
  'compact',
  'regular',
  'roomy',
]
export const colorModeChoices: readonly ColorMode[] = [
  'light',
  'dark',
  'system',
]
export const fontChoices: readonly EditorFont[] = [
  'phone',
  'Georgia',
  'Courier New',
]
export const shadowsChoices: readonly Shadows[] = ['none', 'soft', 'deep']
export const peopleChoices: readonly EditorPeople[] = ['soft', 'cut', 'ink']
export const peopleLooks: Record<EditorPeople, PeopleLook> = {
  soft: softPeople,
  cut: cutPeople,
  ink: inkPeople,
}
export const numbersChoices: readonly EditorNumbers[] = [
  'usual',
  'none',
  'roll',
  'slide',
  'flip',
  'fade',
  'bounce',
  'count',
]
export const selectionChoices: readonly SelectionMotion[] = [
  'liquid',
  'classic',
]
export const speedChoices: readonly MotionSpeed[] = [
  'calm',
  'normal',
  'quick',
  'off',
]
export const languageChoices: readonly EditorLanguage[] = [
  'english',
  'german',
  'french',
  'hebrew',
]
export const vibrationChoices: readonly EditorVibration[] = ['off', 'on']

// What a reader has to write in createDesign: only what isn't the default.
export function pickDesignChoices(settings: DesignSettings): DesignChoices {
  const { brand, corners, density, font, shadows, people } = settings
  const motion = pickMotionChoices(settings)
  const choices: DesignChoices = {}

  if (brand != null) {
    choices.brand = brand
  }

  if (corners != defaultSettings.corners) {
    choices.corners = corners
  }

  if (density != defaultSettings.density) {
    choices.density = density
  }

  if (font != 'phone') {
    choices.font = font
  }

  if (shadows != defaultSettings.shadows) {
    choices.shadows = shadows
  }

  if (people != defaultSettings.people) {
    choices.people = peopleLooks[people]
  }

  if (Object.keys(motion).length > 0) {
    choices.motion = motion
  }

  return choices
}

function pickMotionChoices(settings: DesignSettings) {
  const { entrance, numbers, selection, speed } = settings
  const choices: Partial<DesignMotion> = {}

  if (entrance != defaultSettings.entrance) {
    choices.entrance = entrance
  }

  if (numbers != 'usual') {
    choices.numbers = numbers
  }

  if (selection != defaultSettings.selection) {
    choices.selection = selection
  }

  if (speed != defaultSettings.speed) {
    choices.speed = speed
  }

  return choices
}

export function createDesignFromSettings(settings: DesignSettings) {
  return createDesign(pickDesignChoices(settings))
}

export function isDefaultDesign(settings: DesignSettings) {
  return JSON.stringify(settings) == JSON.stringify(defaultSettings)
}

interface AdjustedBrand {
  page: 'light' | 'dark'
  color: string
}

// A brand that is almost the color of the page gets a visible neighbor.
export function findAdjustedBrand(
  settings: DesignSettings,
): AdjustedBrand | null {
  if (settings.brand == null) {
    return null
  }

  const { light, dark } = createDesignFromSettings(settings)

  if (settings.colorMode != 'dark' && light.primary != settings.brand) {
    return { page: 'light', color: light.primary }
  }

  if (settings.colorMode != 'light' && dark.primary != settings.brand) {
    return { page: 'dark', color: dark.primary }
  }

  return null
}
