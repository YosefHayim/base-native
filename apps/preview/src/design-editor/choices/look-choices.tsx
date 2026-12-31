import { StyleSheet, View } from 'react-native'

import copy from '@/copy/design-editor.json'

import { BrandChoice } from '../brand-choice'
import {
  colorModeChoices,
  cornersChoices,
  type DesignSettings,
  densityChoices,
  type EditorFont,
  findAdjustedBrand,
  fontChoices,
  languageChoices,
  peopleChoices,
  shadowsChoices,
} from '../settings'
import { ChoiceRow } from './choice-row'
import { ColorModePicture } from './color-mode-picture'
import { nameChoices } from './name-choices'
import {
  CornersPicture,
  DensityPicture,
  ShadowsPicture,
} from './shape-pictures'
import { FontPicture, LanguagePicture, PeoplePicture } from './word-pictures'

export interface SettingsChoicesProps {
  settings: DesignSettings
  // The chosen color as it shows on this page, for the pictures.
  paint: string
  onSettingsChange: (settings: DesignSettings) => void
}

export function LookChoices({
  settings,
  paint,
  onSettingsChange,
}: SettingsChoicesProps) {
  function change(changedSetting: Partial<DesignSettings>) {
    onSettingsChange({ ...settings, ...changedSetting })
  }

  return (
    <View style={styles.choices}>
      <BrandChoice
        adjustedLine={writeAdjustedLine(settings)}
        brand={settings.brand}
        onChoose={function chooseBrand(brand) {
          change({ brand })
        }}
      />

      <ChoiceRow
        choices={nameChoices(cornersChoices, copy.corners)}
        chosenId={settings.corners}
        drawPicture={function drawCorners(corners, moment) {
          return <CornersPicture {...moment} corners={corners} paint={paint} />
        }}
        icon="scan"
        title={copy.cornersTitle}
        onChoose={function chooseCorners(corners) {
          change({ corners })
        }}
      />

      <ChoiceRow
        choices={nameChoices(densityChoices, copy.densities)}
        chosenId={settings.density}
        drawPicture={function drawDensity(density, moment) {
          return <DensityPicture {...moment} density={density} paint={paint} />
        }}
        icon="list"
        title={copy.densityTitle}
        onChoose={function chooseDensity(density) {
          change({ density })
        }}
      />

      <ChoiceRow
        choices={nameChoices(colorModeChoices, copy.colorModes)}
        chosenId={settings.colorMode}
        drawPicture={function drawColorMode(colorMode, moment) {
          return <ColorModePicture {...moment} colorMode={colorMode} />
        }}
        icon="sun"
        title={copy.colorModeTitle}
        onChoose={function chooseColorMode(colorMode) {
          change({ colorMode })
        }}
      />

      <ChoiceRow
        choices={fontChoices.map(nameFont)}
        chosenId={settings.font}
        drawPicture={function drawFont(font, moment) {
          return <FontPicture {...moment} font={font} />
        }}
        icon="edit"
        title={copy.fontTitle}
        onChoose={function chooseFont(font) {
          change({ font })
        }}
      />

      <ChoiceRow
        choices={nameChoices(shadowsChoices, copy.shadows)}
        chosenId={settings.shadows}
        drawPicture={function drawShadows(shadows, moment) {
          return <ShadowsPicture {...moment} shadows={shadows} />
        }}
        icon="copy"
        title={copy.shadowsTitle}
        onChoose={function chooseShadows(shadows) {
          change({ shadows })
        }}
      />

      <ChoiceRow
        choices={nameChoices(peopleChoices, copy.peopleLooks)}
        chosenId={settings.people}
        drawPicture={function drawPeople(people, moment) {
          return <PeoplePicture {...moment} people={people} />
        }}
        icon="smile"
        title={copy.peopleTitle}
        onChoose={function choosePeople(people) {
          change({ people })
        }}
      />

      <ChoiceRow
        choices={nameChoices(languageChoices, copy.languages)}
        chosenId={settings.language}
        drawPicture={function drawLanguage(language, moment) {
          return <LanguagePicture {...moment} language={language} />
        }}
        icon="globe"
        title={copy.languageTitle}
        onChoose={function chooseLanguage(language) {
          change({ language })
        }}
      />
    </View>
  )
}

function writeAdjustedLine(settings: DesignSettings) {
  const adjustedBrand = findAdjustedBrand(settings)

  if (adjustedBrand == null) {
    return ''
  }

  if (adjustedBrand.page == 'light') {
    return copy.adjustedInLight.replace('{color}', adjustedBrand.color)
  }

  return copy.adjustedInDark.replace('{color}', adjustedBrand.color)
}

function nameFont(font: EditorFont) {
  if (font == 'phone') {
    return { id: font, name: copy.phoneFont }
  }

  return { id: font, name: font }
}

const styles = StyleSheet.create({
  choices: {
    gap: 6,
  },
})
