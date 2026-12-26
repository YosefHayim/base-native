import { CandleTimer } from 'base-native/candle-timer'

import copy from '@/copy/candle-timer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CandleTimerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <CandleTimer />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
