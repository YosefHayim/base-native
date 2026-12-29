import { useState } from 'react'
import {
  type GardenHabit,
  HabitGarden,
  type HabitPlantKind,
} from 'touchmade/habit-garden'

import copy from '@/copy/habit-garden.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function HabitGardenExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.growthNote} title={copy.growthTitle}>
        <ExampleCase api={copy.growthApi} name={copy.growthName} span="full">
          <HabitGarden habits={plantAll(copy.growthHabits, 'poppy')} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.plantsNote} title={copy.plantsTitle}>
        <ExampleCase api={copy.plantsApi} name={copy.plantsName} span="full">
          <HabitGarden habits={copy.plantsHabits} />
        </ExampleCase>

        <ExampleCase api={copy.missedApi} name={copy.missedName} span="half">
          <HabitGarden habits={plantAll(copy.missedHabits, 'daisy')} />
        </ExampleCase>

        <ExampleCase api={copy.inkApi} name={copy.inkName} span="half">
          <HabitGarden habits={copy.inkHabits} variant="ink" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <PressedGarden />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <HabitGarden daysToFlower={7} habits={copy.smallHabits} size="sm" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
