import { type Gradient, GradientPicker } from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'

import { ClippedSample } from './clipped-sample'

const evening: Gradient = { shape: 'straight', ...copy.evening }

export function GradientPickerSample() {
  return (
    <ClippedSample>
      <GradientPicker
        colors={copy.colors}
        defaultValue={evening}
        entrance="none"
      />
    </ClippedSample>
  )
}
