import { DatePicker } from 'touchmade/date-picker'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const datePickerPlayground = createPlayground({
  control: DatePicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/date-picker': { DatePicker } },
  start: <DatePicker layout="single" minuteStep={5} mode="date-time" />,
  leavesOut: ['value', 'defaultValue'],
  kinds: { minuteStep: { type: 'number', least: 1, most: 30, step: 1 } },
  isWide: true,
})
