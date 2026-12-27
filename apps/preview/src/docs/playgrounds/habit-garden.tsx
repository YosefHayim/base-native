import { HabitGarden } from 'base-native/habit-garden'

import copy from '@/copy/habit-garden.json'

import { createPlayground } from '../playground-section/playground'

const gardenWidth = { width: 300, maxWidth: '100%' } as const

export const habitGardenPlayground = createPlayground({
  control: HabitGarden,
  apiRows: copy.api,
  importsByPath: {
    'base-native/habit-garden': { HabitGarden },
  },
  start: (
    <HabitGarden
      daysToFlower={12}
      habits={copy.playgroundHabits}
      style={gardenWidth}
    />
  ),
  kinds: { daysToFlower: { type: 'number', least: 3, most: 30, step: 1 } },
})
