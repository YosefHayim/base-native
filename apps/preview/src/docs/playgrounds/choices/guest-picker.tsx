import { GuestPicker } from 'touchmade/guest-picker'

import copy from '@/copy/guest-picker.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import { family } from '@/examples/choices/guest-picker-example'

export const guestPickerPlayground = createPlayground({
  control: GuestPicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/guest-picker': { GuestPicker } },
  start: (
    <GuestPicker
      maxGuestsPerRoom={4}
      value={family}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  dataTypes: { value: 'Guests' },
})
