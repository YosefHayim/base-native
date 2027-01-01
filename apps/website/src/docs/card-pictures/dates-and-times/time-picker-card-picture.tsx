import { TimePicker } from 'touchmade/time-picker'

import copy from '@/copy/time-picker.json'

export function TimePickerCardPicture() {
  return (
    <TimePicker defaultValue="09:30" entrance="none" label={copy.pickupLabel} />
  )
}
