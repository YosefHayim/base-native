import { DayAgenda } from 'base-native/day-agenda'

import copy from '@/copy/day-agenda.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DayAgendaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <DayAgenda />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
