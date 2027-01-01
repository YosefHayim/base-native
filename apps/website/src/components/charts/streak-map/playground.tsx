import { StreakMap } from 'touchmade/streak-map'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const workouts = {
  '2027-01-04': 2,
  '2027-02-09': 4,
  '2027-03-10': 1,
  '2027-03-11': 0,
  '2027-03-12': 3,
}

export const streakMapPlayground = createPlayground({
  control: StreakMap,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/streak-map': { StreakMap },
  },
  start: <StreakMap days={workouts} weekStartsOn={1} />,
  leavesOut: ['days', 'defaultValue', 'value', 'levels', 'locale'],
  kinds: { weekStartsOn: { type: 'number', least: 0, most: 6, step: 1 } },
})
