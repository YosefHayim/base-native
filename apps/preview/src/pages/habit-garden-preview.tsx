import {
  type GardenHabit,
  HabitGarden,
  type HabitPlantKind,
} from 'base-native/habit-garden'
import { useState } from 'react'

import copy from '@/copy/habit-garden.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HabitGardenPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.growthNote} title={copy.growthTitle}>
        <SampleCase api={copy.growthApi} name={copy.growthName} span="full">
          <HabitGarden habits={plantAll(copy.growthHabits, 'poppy')} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.plantsNote} title={copy.plantsTitle}>
        <SampleCase api={copy.plantsApi} name={copy.plantsName} span="full">
          <HabitGarden habits={copy.plantsHabits} />
        </SampleCase>

        <SampleCase api={copy.missedApi} name={copy.missedName} span="half">
          <HabitGarden habits={plantAll(copy.missedHabits, 'daisy')} />
        </SampleCase>

        <SampleCase api={copy.inkApi} name={copy.inkName} span="half">
          <HabitGarden habits={copy.inkHabits} variant="ink" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <PressedGarden />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <HabitGarden daysToFlower={7} habits={copy.smallHabits} size="sm" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function PressedGarden() {
  const [habits, setHabits] = useState<GardenHabit[]>(copy.pressHabits)

  function keepDay(habitId: string) {
    setHabits(
      habits.map(function addDay(habit) {
        if (habit.id == habitId) {
          return { ...habit, days: habit.days + 1 }
        }

        return habit
      }),
    )
  }

  return <HabitGarden habits={habits} onHabitPress={keepDay} />
}

function plantAll(
  habits: readonly GardenHabit[],
  plant: HabitPlantKind,
): GardenHabit[] {
  return habits.map(function choosePlant(habit) {
    return { ...habit, plant }
  })
}
