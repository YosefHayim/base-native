import { MonthPicker } from 'touchmade/month-picker'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
  leavesOut: ['mode', 'defaultValue', 'defaultMonth', 'mostMonths', 'words'],
})
