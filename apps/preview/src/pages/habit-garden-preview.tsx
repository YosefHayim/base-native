import { HabitGarden } from 'base-native/habit-garden'

import copy from '@/copy/habit-garden.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HabitGardenPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <HabitGarden />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
