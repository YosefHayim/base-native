import { DepartureBoard } from 'base-native/departure-board'

import copy from '@/copy/departure-board.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DepartureBoardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <DepartureBoard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
