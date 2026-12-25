import {
  type WheelChoice,
  type WheelColumn,
  WheelPicker,
  type WheelPickerLabels,
} from 'base-native/wheel-picker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/wheel-picker.json'

import { FittedSample } from './sample-frame'

export function WheelPickerSample() {
  return (
    <FittedSample
      sampleHeight={pickerSampleHeight}
      sampleWidth={pickerSampleWidth}
    >
      <View style={looks.picker}>
        <WheelPicker
          columns={timeColumns}
          defaultChosenIds={chosenTime}
          defaultOpen
          entrance="none"
          labels={pickerLabels}
        />
      </View>
    </FittedSample>
  )
}

const pickerSampleWidth = 320
const pickerSampleHeight = 255

const looks = StyleSheet.create({
  picker: {
    width: pickerSampleWidth,
  },
})

function createChoice(label: string): WheelChoice {
  return { id: label, label }
}

const pickerLabels: WheelPickerLabels = {
  cancel: copy.cancel,
  confirm: copy.confirm,
  title: copy.whenTitle,
}

const timeColumns: readonly WheelColumn[] = [
  { choices: copy.hours.map(createChoice), id: 'hour' },
  { choices: copy.minutes.map(createChoice), id: 'minute' },
  { choices: copy.periods.map(createChoice), id: 'period' },
]

const chosenTime: readonly string[] = [
  copy.pickedHour,
  copy.pickedMinute,
  copy.pickedPeriod,
]
