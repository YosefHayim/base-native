import { WeekStrip } from 'touchmade/week-strip'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const chosenDay = new Date(2027, 2, 9)

export const weekStripPlayground = createPlayground({
  control: WeekStrip,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/week-strip': { WeekStrip },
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
