import { useEffect } from 'react'
import {
  type WheelChoice,
  type WheelColumn,
  WheelPicker,
  type WheelPickerLabels,
} from 'touchmade/wheel-picker'
import copy from '@/copy/wheel-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/theme-document'

installThemeColors()

interface WheelPickerExample {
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

const WHEEL_PICKER_EXAMPLES: readonly WheelPickerExample[] = [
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

function showWheelPickerExample(example: WheelPickerExample) {
  const labels: WheelPickerLabels = {
    cancel: copy.cancel,
    confirm: copy.confirm,
    title: example.title,
  }

  return (
    <ExampleCase
      api={example.api}
      key={example.name}
      name={example.name}
      span="full"
    >
      <WheelPicker
        columns={example.columns}
        defaultValue={example.chosenIds}
        defaultOpen={true}
        entrance="none"
        labels={labels}
      />
    </ExampleCase>
  )
}

export function WheelPickerExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {WHEEL_PICKER_EXAMPLES.map(showWheelPickerExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
