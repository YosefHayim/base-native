import { GradientPicker } from 'base-native/gradient-picker'
import { theme } from 'base-native/theme'

import copy from '@/copy/gradient-picker.json'

import { FittedSample } from './sample-frame'

export function GradientPickerSample() {
  return (
    <FittedSample
      sampleHeight={gradientSampleHeight}
      sampleWidth={gradientSampleWidth}
    >
      <GradientPicker copy={copy} entrance="none" startingKind="linear" />
    </FittedSample>
  )
}

// 14px copy lays out on an 18px line. The heading does not set a line height.

const stopGapCount = 2 - 1
const stopListHeight = 20 * 2 + theme.actionGap * stopGapCount

const gradientGapCount = 5 - 1
const gradientSampleWidth = 280
const gradientSampleHeight =
  140 +
  theme.controlHeightSmall +
  18 +
  stopListHeight +
  theme.controlHeightSmall +
  theme.dialogGap * gradientGapCount
