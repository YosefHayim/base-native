import { StyleSheet, View } from 'react-native'
import {
  type WheelChoice,
  type WheelColumn,
  WheelPicker,
  type WheelPickerLabels,
} from 'touchmade/wheel-picker'

import copy from '@/copy/wheel-picker.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function WheelPickerCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={pickerCardPictureHeight}
      cardPictureWidth={pickerCardPictureWidth}
    >
      <View style={looks.picker}>
        <WheelPicker
          columns={timeColumns}
          defaultValue={chosenTime}
          defaultOpen
          entrance="none"
          labels={pickerLabels}
        />
      </View>
    </FittedCardPicture>
  )
}

const pickerCardPictureWidth = 320
const pickerCardPictureHeight = 255

const looks = StyleSheet.create({
  picker: {
    width: pickerCardPictureWidth,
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
