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

const previewWidth = 280
const previewHeight = 140
const swatchSide = 20
const openingStopCount = 2
// 14px copy lays out on an 18px line. The heading does not set a line height.
const labelLineHeight = 18
const stopGapCount = openingStopCount - 1
const stopListHeight =
  swatchSide * openingStopCount + theme.actionGap * stopGapCount
const gradientSectionCount = 5
const gradientGapCount = gradientSectionCount - 1
const gradientSampleWidth = previewWidth
const gradientSampleHeight =
  previewHeight +
  theme.controlHeightSmall +
  labelLineHeight +
  stopListHeight +
  theme.controlHeightSmall +
  theme.dialogGap * gradientGapCount
