import { HabitGarden } from 'base-native/habit-garden'

import copy from '@/copy/habit-garden.json'

import { createPlayground } from '../playground-section/playground'

export const habitGardenPlayground = createPlayground({
  control: HabitGarden,
  apiRows: copy.api,
  importsByPath: {
    'base-native/habit-garden': { HabitGarden },
  },
  start: <HabitGarden />,
})
