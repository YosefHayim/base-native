import { DayAgenda } from 'base-native/day-agenda'

import copy from '@/copy/day-agenda.json'

import { createPlayground } from '../playground-section/playground'

export const dayAgendaPlayground = createPlayground({
  control: DayAgenda,
  apiRows: copy.api,
  importsByPath: {
    'base-native/day-agenda': { DayAgenda },
  },
  start: <DayAgenda />,
})
