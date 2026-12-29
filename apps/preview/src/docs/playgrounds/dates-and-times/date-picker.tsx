import { DatePicker } from 'touchmade/date-picker'

import copy from '@/copy/date-picker.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const datePickerPlayground = createPlayground({
  control: DatePicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/date-picker': { DatePicker } },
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
