import { useEffect } from 'react'
import { Stepper } from 'touchmade/stepper'
import copy from '@/copy/stepper.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/theme-document'

installThemeColors()

interface StepperExample {
  api: string
  name: string
  defaultAmount: number
  isDisabled: boolean
}

const EXAMPLE_LEAST_AMOUNT = 0
const EXAMPLE_MOST_AMOUNT = 10

const STEPPER_EXAMPLES: readonly StepperExample[] = [
  {
    api: copy.defaultApi,
    name: copy.defaultName,
    defaultAmount: 1,
    isDisabled: false,
  },
  {
    api: copy.minimumApi,
    name: copy.minimumName,
    defaultAmount: 0,
    isDisabled: false,
  },
  {
    api: copy.maximumApi,
    name: copy.maximumName,
    defaultAmount: 10,
    isDisabled: false,
  },
  {
    api: copy.disabledApi,
    name: copy.disabledName,
    defaultAmount: 3,
    isDisabled: true,
  },
]

function showStepperExample(example: StepperExample) {
  return (
    <ExampleCase
      key={example.name}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <Stepper
        defaultValue={example.defaultAmount}
        entrance="none"
        disabled={example.isDisabled}
        min={EXAMPLE_LEAST_AMOUNT}
        max={EXAMPLE_MOST_AMOUNT}
      />
    </ExampleCase>
  )
}

export function StepperExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.boundsNote} title={copy.boundsTitle}>
        {STEPPER_EXAMPLES.map(showStepperExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
