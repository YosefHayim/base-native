import { MonthPicker } from 'touchmade/month-picker'

import copy from '@/copy/month-picker.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const chosenMonth = new Date(2027, 2, 1)

export const monthPickerPlayground = createPlayground({
  control: MonthPicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/month-picker': { MonthPicker } },
  start: (
    <MonthPicker
      label={copy.fieldMonth}
      layout="inline"
      onValueChange={changesSetting('value')}
      value={chosenMonth}
    />
  ),
  leavesOut: ['mode', 'defaultValue', 'defaultMonth', 'mostMonths', 'labels'],
})
