import {
  type ColorMode,
  type Corners,
  createTheme,
  type Density,
} from 'base-native/theme'

export interface ThemeSettings {
  // Without a brand the kit is black on light and white on dark.
  brand: string | null
  corners: Corners
  density: Density
  colorMode: ColorMode
}

export const defaultSettings: ThemeSettings = {
  brand: null,
  corners: 'soft',
  density: 'regular',
  colorMode: 'system',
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

export function createThemeFromSettings({
  brand,
  corners,
  density,
}: Omit<ThemeSettings, 'colorMode'>) {
  if (brand == null) {
    return createTheme({ corners, density })
  }

  return createTheme({ brand, corners, density })
}

export function isDefaultTheme(settings: ThemeSettings) {
  return (
    settings.brand == defaultSettings.brand &&
    settings.corners == defaultSettings.corners &&
    settings.density == defaultSettings.density &&
    settings.colorMode == defaultSettings.colorMode
  )
}

interface AdjustedBrand {
  page: 'light' | 'dark'
  color: string
}

// A brand that is almost the color of the page gets a visible neighbor.
export function findAdjustedBrand(
  settings: ThemeSettings,
): AdjustedBrand | null {
  if (settings.brand == null) {
    return null
  }

  const { light, dark } = createThemeFromSettings(settings)

  if (settings.colorMode != 'dark' && light.primary != settings.brand) {
    return { page: 'light', color: light.primary }
  }

  if (settings.colorMode != 'light' && dark.primary != settings.brand) {
    return { page: 'dark', color: dark.primary }
  }

  return null
}
