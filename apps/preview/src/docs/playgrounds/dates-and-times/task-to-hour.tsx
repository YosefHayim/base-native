import { TaskToHour } from 'touchmade/task-to-hour'

import copy from '@/copy/task-to-hour.json'

import { createPlayground } from '@/docs/playground-section/playground'

const planWidth = { width: 320, maxWidth: '100%' } as const

export const taskToHourPlayground = createPlayground({
  control: TaskToHour,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/task-to-hour': { TaskToHour },
  },
  start: (
    <TaskToHour
      defaultTasks={[
        { id: 'invoice', title: 'Send the March invoices', minutes: 45 },
        { id: 'dentist', title: 'Call the dentist', minutes: 15 },
        { id: 'standup', title: 'Team call', minutes: 30, from: 570 },
      ]}
      disabled={false}
      fromHour={9}
      now={552}
      size="md"
      step={15}
      style={planWidth}
      toHour={13}
    />
  ),
  leavesOut: ['tasks', 'formatTime', 'words', 'dayHeight'],
  kinds: {
    fromHour: { type: 'number', least: 6, most: 11, step: 1 },
    toHour: { type: 'number', least: 12, most: 20, step: 1 },
    now: { type: 'number', least: 540, most: 780, step: 5 },
    step: { type: 'number', least: 5, most: 30, step: 5 },
  },
  dataTypes: { defaultTasks: 'HourTask[]' },
})
