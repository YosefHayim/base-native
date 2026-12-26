import { Calendar } from 'base-native/calendar'

import copy from '@/copy/calendar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const chosenDay = new Date(2027, 2, 14)

export const calendarPlayground = createPlayground({
  control: Calendar,
  apiRows: copy.api,
  importsByPath: { 'base-native/calendar': { Calendar } },
  start: <Calendar value={chosenDay} onValueChange={changesSetting('value')} />,
  leavesOut: ['mode'],
})
