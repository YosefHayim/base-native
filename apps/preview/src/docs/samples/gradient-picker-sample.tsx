import { GradientPicker } from 'base-native/gradient-picker'

import copy from '@/copy/gradient-picker.json'

import { ClippedSample } from './clipped-sample'

export function GradientPickerSample() {
  return (
    <ClippedSample>
      <GradientPicker copy={copy} entrance="none" startingKind="linear" />
    </ClippedSample>
  )
}
