import { StyleSheet, View } from 'react-native'
import { entrancePresets } from 'touchmade/entrance'

import copy from '@/copy/design-editor.json'
import { PeopleRow } from '@/docs/example-apps/people-row'
import { EntranceTiles } from '@/docs/stages/entrance-tiles'

import { BrandChoice } from './brand-choice'
import { ChoiceTiles } from './choice-tiles'
import { SelectionExample } from './selection-example'
import { ColorModeGlyph, CornersGlyph, DensityGlyph } from './setting-glyphs'
import {
  colorModeChoices,
  cornersChoices,
  type DesignSettings,
  densityChoices,
  fontChoices,
  languageChoices,
  numbersChoices,
  peopleChoices,
  peopleLooks,
  selectionChoices,
  shadowsChoices,
  speedChoices,
  vibrationChoices,
} from './settings'
import { type NamedChoice, WordChoice } from './word-choice'

export type SettingName = keyof DesignSettings

export interface SettingsControl {
  settings: DesignSettings
  onSettingsChange: (settings: DesignSettings) => void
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
  function change(changedSetting: Partial<DesignSettings>) {
    onSettingsChange({ ...settings, ...changedSetting })
  }

  switch (settingName) {
    case 'brand':
      return (
        <BrandChoice
          brand={settings.brand}
          isShort={isShort}
          onChoose={function chooseBrand(brand) {
            change({ brand })
          }}
        />
      )

    case 'corners':
      return (
        <ChoiceTiles
          choices={cornersTiles}
          chosenId={settings.corners}
          title={copy.cornersTitle}
          onChoose={function chooseCorners(corners) {
            change({ corners })
          }}
        />
      )

    case 'density':
      return (
        <ChoiceTiles
          choices={densityTiles}
          chosenId={settings.density}
          title={copy.densityTitle}
          onChoose={function chooseDensity(density) {
            change({ density })
          }}
        />
      )

    case 'colorMode':
      return (
        <ChoiceTiles
          choices={colorModeTiles}
          chosenId={settings.colorMode}
          title={copy.colorModeTitle}
          onChoose={function chooseColorMode(colorMode) {
            change({ colorMode })
          }}
        />
      )

    case 'font':
      return (
        <WordChoice
          choices={fontWords}
          chosenId={settings.font}
          isShort={isShort}
          title={copy.fontTitle}
          onChoose={function chooseFont(font) {
            change({ font })
          }}
        />
      )

    case 'shadows':
      return (
        <WordChoice
          choices={nameChoices(shadowsChoices, copy.shadows)}
          chosenId={settings.shadows}
          isShort={isShort}
          title={copy.shadowsTitle}
          onChoose={function chooseShadows(shadows) {
            change({ shadows })
          }}
        />
      )

    case 'people':
      return (
        <View style={[styles.example, isShort && styles.shortExample]}>
          <WordChoice
            choices={nameChoices(peopleChoices, copy.peopleLooks)}
            chosenId={settings.people}
            isShort={false}
            title={copy.peopleTitle}
            onChoose={function choosePeople(people) {
              change({ people })
            }}
          />
          <PeopleRow people={peopleLooks[settings.people]} size="md" />
        </View>
      )

    case 'entrance':
      if (isShort) {
        return (
          <WordChoice
            choices={entranceWords}
            chosenId={settings.entrance}
            isShort={isShort}
            title={copy.entranceTitle}
            onChoose={function chooseEntrance(entrance) {
              change({ entrance })
            }}
          />
        )
      }

      return (
        <EntranceTiles
          chosenPreset={settings.entrance}
          label={copy.entranceTitle}
          size="sm"
          onPress={function chooseEntrance(entrance) {
            change({ entrance })
          }}
        />
      )

    case 'numbers':
      return (
        <WordChoice
          choices={nameChoices(numbersChoices, copy.numbers)}
          chosenId={settings.numbers}
          isShort={isShort}
          title={copy.numbersTitle}
          onChoose={function chooseNumbers(numbers) {
            change({ numbers })
          }}
        />
      )

    case 'selection':
      return (
        <View style={[styles.example, isShort && styles.shortExample]}>
          <WordChoice
            choices={nameChoices(selectionChoices, copy.selections)}
            chosenId={settings.selection}
            isShort={false}
            title={copy.selectionTitle}
            onChoose={function chooseSelection(selection) {
              change({ selection })
            }}
          />
          <SelectionExample selection={settings.selection} />
        </View>
      )

    case 'speed':
      return (
        <WordChoice
          choices={nameChoices(speedChoices, copy.speeds)}
          chosenId={settings.speed}
          isShort={isShort}
          title={copy.speedTitle}
          onChoose={function chooseSpeed(speed) {
            change({ speed })
          }}
        />
      )

    case 'language':
      return (
        <WordChoice
          choices={nameChoices(languageChoices, copy.languages)}
          chosenId={settings.language}
          isShort={isShort}
          title={copy.languageTitle}
          onChoose={function chooseLanguage(language) {
            change({ language })
          }}
        />
      )

    case 'vibration':
      return (
        <WordChoice
          choices={nameChoices(vibrationChoices, copy.vibrations)}
          chosenId={settings.vibration}
          isShort={isShort}
          title={copy.vibrationTitle}
          onChoose={function chooseVibration(vibration) {
            change({ vibration })
          }}
        />
      )
  }
}

export const settingTitles: readonly { name: SettingName; title: string }[] = [
  { name: 'brand', title: copy.colorTitle },
  { name: 'corners', title: copy.cornersTitle },
  { name: 'density', title: copy.densityTitle },
  { name: 'colorMode', title: copy.colorModeTitle },
  { name: 'font', title: copy.fontTitle },
  { name: 'shadows', title: copy.shadowsTitle },
  { name: 'people', title: copy.peopleTitle },
  { name: 'entrance', title: copy.entranceTitle },
  { name: 'numbers', title: copy.numbersTitle },
  { name: 'selection', title: copy.selectionTitle },
  { name: 'speed', title: copy.speedTitle },
  { name: 'language', title: copy.languageTitle },
  { name: 'vibration', title: copy.vibrationTitle },
]

const styles = StyleSheet.create({
  example: {
    gap: 10,
  },
  shortExample: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
})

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

// Each name is written in its own font.
const fontWords = fontChoices.map(function createWord(font) {
  if (font == 'phone') {
    return { id: font, name: copy.phoneFont }
  }

  return { id: font, name: font, look: { fontFamily: font } }
})

const entranceWords = entrancePresets.map(function createWord(entrance) {
  return { id: entrance, name: entrance }
})

function nameChoices<Id extends string>(
  ids: readonly Id[],
  names: Record<Id, string>,
): readonly NamedChoice<Id>[] {
  return ids.map(function nameChoice(id) {
    return { id, name: names[id] }
  })
}
