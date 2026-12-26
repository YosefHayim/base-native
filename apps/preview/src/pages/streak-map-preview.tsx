import { StreakMap } from 'base-native/streak-map'

import copy from '@/copy/streak-map.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const workouts = inventWorkouts()

export function StreakMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StreakMap days={workouts} locale="en-GB" size="sm" />
        </SampleCase>

        <SampleCase api={copy.mediumApi} name={copy.mediumName} span="half">
          <StreakMap days={workouts} locale="en-GB" />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <StreakMap days={workouts} locale="en-GB" size="lg" />
        </SampleCase>

        <SampleCase api={copy.levelsApi} name={copy.levelsName} span="half">
          <StreakMap days={workouts} levels={[2, 4, 6, 8]} locale="en-GB" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
