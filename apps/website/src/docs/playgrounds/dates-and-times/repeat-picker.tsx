import { Button } from 'touchmade/button'
import { RepeatPicker } from 'touchmade/repeat-picker'

import copy from '@/copy/repeat-picker.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import {
  everySecondWeek,
  MONDAY,
} from '@/examples/dates-and-times/repeat-picker-example'

export const repeatPickerPlayground = createPlayground({
  control: RepeatPicker,
  apiRows: copy.api,
  otherKitParts: [Button],
  importsByPath: { 'touchmade/repeat-picker': { RepeatPicker } },
  start: (
    <RepeatPicker
      startDate={MONDAY}
      value={everySecondWeek}
      weekStartsOn="sunday"
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  dataTypes: { value: 'RepeatRule | null' },
})
