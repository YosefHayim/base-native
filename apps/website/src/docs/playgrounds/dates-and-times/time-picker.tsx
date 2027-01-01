import { TimePicker } from 'touchmade/time-picker'

import copy from '@/copy/time-picker.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const fieldSize = { width: 260 }

export const timePickerPlayground = createPlayground({
  control: TimePicker,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/time-picker': { TimePicker },
  },
  start: (
    <TimePicker
      label={copy.pickupLabel}
      maxTime="13:30"
      minTime="07:00"
      minuteStep={5}
      onValueChange={changesSetting('value')}
      placeholder={copy.pickupPlaceholder}
      style={fieldSize}
      value="09:30"
    />
  ),
  leavesOut: ['defaultValue'],
  dataTypes: { value: 'string | null' },
  kinds: { minuteStep: { type: 'number', least: 1, most: 30, step: 1 } },
})
