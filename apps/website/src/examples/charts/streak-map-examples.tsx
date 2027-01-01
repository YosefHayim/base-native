import { StreakMap } from 'touchmade/streak-map'

import copy from '@/copy/streak-map.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const workouts = inventWorkouts()

export function StreakMapExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StreakMap days={workouts} locale="en-GB" size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="half">
          <StreakMap days={workouts} locale="en-GB" />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <StreakMap days={workouts} locale="en-GB" size="lg" />
        </ExampleCase>

        <ExampleCase api={copy.levelsApi} name={copy.levelsName} span="half">
          <StreakMap days={workouts} levels={[2, 4, 6, 8]} locale="en-GB" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function inventWorkouts() {
  const amounts: Record<string, number> = {}

  for (const place of Array.from({ length: 120 }).keys()) {
    const day = new Date(Date.UTC(2027, 0, 1 + place))
    const dayKey = day.toISOString().slice(0, 10)

    amounts[dayKey] = (place * 7) % 9
  }

  return amounts
}
