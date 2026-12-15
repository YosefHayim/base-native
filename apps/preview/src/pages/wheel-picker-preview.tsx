import {
  WheelPicker,
  type WheelChoice,
  type WheelColumn,
  type WheelPickerLabels,
} from 'base-native/wheel-picker'
import { useEffect } from 'react'
import copy from '@/copy/wheel-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface WheelPickerSample {
  api: string
  chosenIds: readonly string[]
  columns: readonly WheelColumn[]
  name: string
  title: string
}

function createLabeledChoices(
  labels: readonly string[],
): readonly WheelChoice[] {
  return labels.map(function createLabeledChoice(label: string) {
    return {
      id: label,
      label,
    }
  })
}

function pickKnownLabel(labels: readonly string[], label: string): string {
  const isKnown = labels.includes(label)

  if (isKnown == false) {
    throw new Error('Wheel preview is missing a choice label.')
  }

  return label
}

const FRUIT_COLUMNS: readonly WheelColumn[] = [
  {
    choices: createLabeledChoices(copy.fruits),
    id: 'fruit',
  },
]

const WHEN_COLUMNS: readonly WheelColumn[] = [
  {
    choices: createLabeledChoices(copy.hours),
    id: 'hour',
  },
  {
    choices: createLabeledChoices(copy.minutes),
    id: 'minute',
  },
  {
    choices: createLabeledChoices(copy.periods),
    id: 'period',
  },
]

const FRUIT_CHOSEN: readonly string[] = [
  pickKnownLabel(copy.fruits, copy.pickedFruit),
]

const WHEN_CHOSEN: readonly string[] = [
  pickKnownLabel(copy.hours, copy.pickedHour),
  pickKnownLabel(copy.minutes, copy.pickedMinute),
  pickKnownLabel(copy.periods, copy.pickedPeriod),
]

const WHEEL_PICKER_SAMPLES: readonly WheelPickerSample[] = [
  {
    api: copy.oneApi,
    chosenIds: FRUIT_CHOSEN,
    columns: FRUIT_COLUMNS,
    name: copy.oneName,
    title: copy.fruitTitle,
  },
  {
    api: copy.threeApi,
    chosenIds: WHEN_CHOSEN,
    columns: WHEN_COLUMNS,
    name: copy.threeName,
    title: copy.whenTitle,
  },
]

function showWheelPickerSample(sample: WheelPickerSample) {
  const labels: WheelPickerLabels = {
    cancel: copy.cancel,
    confirm: copy.confirm,
    title: sample.title,
  }

  return (
    <SampleCase
      api={sample.api}
      key={sample.name}
      name={sample.name}
      span="full"
    >
      <WheelPicker
        columns={sample.columns}
        defaultChosenIds={sample.chosenIds}
        defaultOpen={true}
        entrance="none"
        labels={labels}
      />
    </SampleCase>
  )
}

export function WheelPickerPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {WHEEL_PICKER_SAMPLES.map(showWheelPickerSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
