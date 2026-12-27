import { DayAgenda } from 'base-native/day-agenda'

import copy from '@/copy/day-agenda.json'

import { createPlayground } from '../playground-section/playground'

const agendaWidth = { width: 300, maxWidth: '100%' } as const

export const dayAgendaPlayground = createPlayground({
  control: DayAgenda,
  apiRows: copy.api,
  importsByPath: {
    'base-native/day-agenda': { DayAgenda },
  },
  start: (
    <DayAgenda
      defaultEvents={[
        { id: 'hanna', title: copy.sampleFirst, from: 540, to: 600 },
        {
          id: 'clara',
          title: copy.sampleSecond,
          from: 630,
          to: 720,
          variant: 'primary',
        },
        { id: 'leo', title: copy.sampleThird, from: 660, to: 690 },
      ]}
      disabled={false}
      fromHour={9}
      now={612}
      size="md"
      step={15}
      style={agendaWidth}
      toHour={13}
    />
  ),
  leavesOut: ['events', 'formatTime', 'labels'],
  kinds: {
    fromHour: { type: 'number', least: 6, most: 11, step: 1 },
    toHour: { type: 'number', least: 12, most: 20, step: 1 },
    now: { type: 'number', least: 540, most: 780, step: 5 },
    step: { type: 'number', least: 5, most: 30, step: 5 },
  },
  dataTypes: { defaultEvents: 'AgendaEvent[]' },
})
