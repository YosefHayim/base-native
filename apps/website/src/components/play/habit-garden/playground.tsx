import { HabitGarden } from 'touchmade/habit-garden'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const gardenWidth = { width: 300, maxWidth: '100%' } as const

export const habitGardenPlayground = createPlayground({
  control: HabitGarden,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/habit-garden': { HabitGarden },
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
