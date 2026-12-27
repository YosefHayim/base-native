import { TimePicker } from 'base-native/time-picker'

import copy from '@/copy/time-picker.json'

export function TimePickerSample() {
  return (
    <TimePicker defaultValue="09:30" entrance="none" label={copy.pickupLabel} />
  )
}
