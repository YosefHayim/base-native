import { SeatMap } from 'base-native/seat-map'

import copy from '@/copy/seat-map.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SeatMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SeatMap />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
