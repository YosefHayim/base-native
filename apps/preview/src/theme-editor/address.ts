import { readBrand } from './brand-text'
import {
  colorModeChoices,
  cornersChoices,
  defaultSettings,
  densityChoices,
  type ThemeSettings,
} from './settings'

// The same name twice in an address arrives as a list.
type AddressWord = string | string[] | undefined

export interface ThemeAddress {
  brand?: AddressWord
  corners?: AddressWord
  density?: AddressWord
  mode?: AddressWord
}

export function readThemeAddress(address: ThemeAddress): ThemeSettings {
  const settings = { ...defaultSettings }

  if (typeof address.brand == 'string') {
    settings.brand = readBrand(address.brand)
  }

  const corners = cornersChoices.find(function isInAddress(choice) {
    return choice == address.corners
  })

  if (corners != null) {
    settings.corners = corners
  }

  const density = densityChoices.find(function isInAddress(choice) {
    return choice == address.density
  })

  if (density != null) {
    settings.density = density
  }

  const colorMode = colorModeChoices.find(function isInAddress(choice) {
    return choice == address.mode
  })

  if (colorMode != null) {
    settings.colorMode = colorMode
  }

  return settings
}

// An undefined word leaves the address, so the default theme has a plain one.
export function writeThemeAddress(settings: ThemeSettings) {
  const address: Record<keyof ThemeAddress, string | undefined> = {
    brand: undefined,
    corners: undefined,
    density: undefined,
    mode: undefined,
  }

  if (settings.brand != null) {
    address.brand = settings.brand.slice(1)
  }

  if (settings.corners != defaultSettings.corners) {
    address.corners = settings.corners
  }

  if (settings.density != defaultSettings.density) {
    address.density = settings.density
  }

  if (settings.colorMode != defaultSettings.colorMode) {
    address.mode = settings.colorMode
  }

  return address
}
