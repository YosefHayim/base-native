import { HabitGarden } from 'base-native/habit-garden'

import copy from '@/copy/habit-garden.json'

import { FittedSample } from './sample-frame'

export function HabitGardenSample() {
  return (
    <FittedSample sampleHeight={198} sampleWidth={210}>
      <HabitGarden habits={copy.sampleHabits} size="sm" />
    </FittedSample>
  )
}
