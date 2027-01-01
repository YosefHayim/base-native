import { Avatar } from 'touchmade/avatar'
import { Badge } from 'touchmade/badge'
import { Calendar } from 'touchmade/calendar'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/calendar.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const chosenDay = new Date(2027, 2, 14)

export const calendarPlayground = createPlayground({
  control: Calendar,
  apiRows: copy.api,
  otherKitParts: [Avatar, Badge, Switch],
  importsByPath: { 'touchmade/calendar': { Calendar } },
  start: <Calendar value={chosenDay} onValueChange={changesSetting('value')} />,
  leavesOut: ['mode'],
})
