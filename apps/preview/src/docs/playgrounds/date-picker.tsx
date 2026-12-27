import { DatePicker } from 'base-native/date-picker'

import copy from '@/copy/date-picker.json'

import { createPlayground } from '../playground-section/playground'

export const datePickerPlayground = createPlayground({
  control: DatePicker,
  apiRows: copy.api,
  importsByPath: { 'base-native/date-picker': { DatePicker } },
  start: (
    <DatePicker
      labels={copy.labels}
      layout="single"
      minuteStep={5}
      mode="date-time"
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: { minuteStep: { type: 'number', least: 1, most: 30, step: 1 } },
  isWide: true,
})
