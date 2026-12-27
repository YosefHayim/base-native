import { Calendar } from 'touchmade/calendar'

import copy from '@/copy/calendar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const chosenDay = new Date(2027, 2, 14)

export const calendarPlayground = createPlayground({
  control: Calendar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/calendar': { Calendar } },
  start: <Calendar value={chosenDay} onValueChange={changesSetting('value')} />,
  leavesOut: ['mode'],
})
