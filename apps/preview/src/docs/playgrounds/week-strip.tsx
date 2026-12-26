import { WeekStrip } from 'base-native/week-strip'

import copy from '@/copy/week-strip.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const chosenDay = new Date(2027, 2, 9)

export const weekStripPlayground = createPlayground({
  control: WeekStrip,
  apiRows: copy.api,
  importsByPath: {
    'base-native/week-strip': { WeekStrip },
  },
  start: (
    <WeekStrip
      value={chosenDay}
      onValueChange={changesSetting('value')}
      weekStartsOn={1}
    />
  ),
  leavesOut: ['defaultValue', 'marks', 'locale'],
  kinds: { weekStartsOn: { type: 'number', least: 0, most: 6, step: 1 } },
})
