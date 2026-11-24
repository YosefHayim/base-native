import { GradientPicker } from 'base-native/gradient-picker'

import copy from '@/copy/gradient-picker.json'

export function GradientPickerPreview() {
  return <GradientPicker copy={copy} startingKind="linear" />
}
