import { Button } from 'touchmade/button'
import { WeeklyHours } from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const weeklyHoursPlayground = createPlayground({
  control: WeeklyHours,
  apiRows: copy.api,
  otherKitParts: [Button],
  importsByPath: { 'touchmade/weekly-hours': { WeeklyHours } },
  start: (
    <WeeklyHours
      clock={24}
      minuteStep={15}
      readOnly={false}
      value={copy.salonHours}
      weekStartsOn="monday"
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'now'],
  dataTypes: { value: 'WeekHours' },
  kinds: { minuteStep: { type: 'number', least: 5, most: 30, step: 5 } },
})
