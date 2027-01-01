import { StyleSheet, View } from 'react-native'
import { entrancePresets } from 'touchmade/entrance'

import copy from '@/copy/design-editor.json'

import {
  type DesignSettings,
  numbersChoices,
  selectionChoices,
  speedChoices,
  vibrationChoices,
} from '../settings'
import { ChoiceRow } from './choice-row'
import { EntrancePicture } from './entrance-picture'
import type { SettingsChoicesProps } from './look-choices'
import { nameChoices } from './name-choices'
import { NumbersPicture } from './numbers-picture'
import { SelectionPicture } from './selection-picture'
import { SpeedPicture } from './speed-picture'
import { VibrationPicture } from './vibration-picture'

export function MovementChoices({
  settings,
  paint,
  onSettingsChange,
}: SettingsChoicesProps) {
  function change(changedSetting: Partial<DesignSettings>) {
    onSettingsChange({ ...settings, ...changedSetting })
  }

  return (
    <View style={styles.choices}>
      <ChoiceRow
        choices={nameChoices(entrancePresets, copy.entrances)}
        chosenId={settings.entrance}
        drawPicture={function drawEntrance(entrance, moment) {
          return (
            <EntrancePicture {...moment} entrance={entrance} paint={paint} />
          )
        }}
        icon="log-in"
        title={copy.entranceTitle}
        onChoose={function chooseEntrance(entrance) {
          change({ entrance })
        }}
      />

      <ChoiceRow
        choices={nameChoices(numbersChoices, copy.numbers)}
        chosenId={settings.numbers}
        drawPicture={function drawNumbers(numbers, moment) {
          return <NumbersPicture {...moment} numbers={numbers} />
        }}
        icon="trend-up"
        title={copy.numbersTitle}
        onChoose={function chooseNumbers(numbers) {
          change({ numbers })
        }}
      />

      <ChoiceRow
        choices={nameChoices(speedChoices, copy.speeds)}
        chosenId={settings.speed}
        drawPicture={function drawSpeed(speed, moment) {
          return <SpeedPicture {...moment} paint={paint} speed={speed} />
        }}
        icon="timer"
        title={copy.speedTitle}
        onChoose={function chooseSpeed(speed) {
          change({ speed })
        }}
      />

      <ChoiceRow
        choices={nameChoices(selectionChoices, copy.selections)}
        chosenId={settings.selection}
        drawPicture={function drawSelection(selection, moment) {
          return (
            <SelectionPicture {...moment} paint={paint} selection={selection} />
          )
        }}
        icon="check-circle"
        title={copy.selectionTitle}
        onChoose={function chooseSelection(selection) {
          change({ selection })
        }}
      />

      <ChoiceRow
        choices={nameChoices(vibrationChoices, copy.vibrations)}
        chosenId={settings.vibration}
        drawPicture={function drawVibration(vibration, moment) {
          return <VibrationPicture {...moment} vibration={vibration} />
        }}
        icon="mobile"
        title={copy.vibrationTitle}
        onChoose={function chooseVibration(vibration) {
          change({ vibration })
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  choices: {
    gap: 14,
  },
})
