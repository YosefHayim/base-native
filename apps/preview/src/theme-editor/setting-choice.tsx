import type { ColorMode, Corners, Density } from 'base-native/theme'

import copy from '@/copy/theme-editor.json'

import { BrandChoice } from './brand-choice'
import { ChoiceTiles } from './choice-tiles'
import { ColorModeGlyph, CornersGlyph, DensityGlyph } from './setting-glyphs'
import {
  colorModeChoices,
  cornersChoices,
  densityChoices,
  type ThemeSettings,
} from './settings'

export type SettingName = keyof ThemeSettings

export interface SettingsControl {
  settings: ThemeSettings
  onSettingsChange: (settings: ThemeSettings) => void
}

interface SettingChoiceProps extends SettingsControl {
  settingName: SettingName
  isShort: boolean
}

export function SettingChoice({
  settingName,
  isShort,
  settings,
  onSettingsChange,
}: SettingChoiceProps) {
  function handleBrandChoose(brand: string | null) {
    onSettingsChange({ ...settings, brand })
  }

  function handleCornersChoose(corners: Corners) {
    onSettingsChange({ ...settings, corners })
  }

  function handleDensityChoose(density: Density) {
    onSettingsChange({ ...settings, density })
  }

  function handleColorModeChoose(colorMode: ColorMode) {
    onSettingsChange({ ...settings, colorMode })
  }

  switch (settingName) {
    case 'brand':
      return (
        <BrandChoice
          brand={settings.brand}
          isShort={isShort}
          onChoose={handleBrandChoose}
        />
      )

    case 'corners':
      return (
        <ChoiceTiles
          choices={cornersTiles}
          chosenId={settings.corners}
          title={copy.cornersTitle}
          onChoose={handleCornersChoose}
        />
      )

    case 'density':
      return (
        <ChoiceTiles
          choices={densityTiles}
          chosenId={settings.density}
          title={copy.densityTitle}
          onChoose={handleDensityChoose}
        />
      )

    case 'colorMode':
      return (
        <ChoiceTiles
          choices={colorModeTiles}
          chosenId={settings.colorMode}
          title={copy.colorModeTitle}
          onChoose={handleColorModeChoose}
        />
      )
  }
}

export const settingTitles: readonly { name: SettingName; title: string }[] = [
  { name: 'brand', title: copy.colorTitle },
  { name: 'corners', title: copy.cornersTitle },
  { name: 'density', title: copy.densityTitle },
  { name: 'colorMode', title: copy.colorModeTitle },
]

const cornersTiles = cornersChoices.map(function createTile(corners) {
  return {
    id: corners,
    name: copy.corners[corners],
    glyph: <CornersGlyph corners={corners} />,
  }
})

const densityTiles = densityChoices.map(function createTile(density) {
  return {
    id: density,
    name: copy.densities[density],
    glyph: <DensityGlyph density={density} />,
  }
})

const colorModeTiles = colorModeChoices.map(function createTile(colorMode) {
  return {
    id: colorMode,
    name: copy.colorModes[colorMode],
    glyph: <ColorModeGlyph colorMode={colorMode} />,
  }
})
