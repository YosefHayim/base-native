import { Stepper } from 'base-native/stepper'
import { useEffect } from 'react'
import copy from '@/copy/stepper.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface StepperSample {
  api: string
  name: string
  defaultAmount: number
  isDisabled: boolean
}

const SAMPLE_LEAST_AMOUNT = 0
const SAMPLE_MOST_AMOUNT = 10

const STEPPER_SAMPLES: readonly StepperSample[] = [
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

function showStepperSample(sample: StepperSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <Stepper
        defaultAmount={sample.defaultAmount}
        entrance="none"
        isDisabled={sample.isDisabled}
        leastAmount={SAMPLE_LEAST_AMOUNT}
        mostAmount={SAMPLE_MOST_AMOUNT}
      />
    </SampleCase>
  )
}

export function StepperPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.boundsNote} title={copy.boundsTitle}>
        {STEPPER_SAMPLES.map(showStepperSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
