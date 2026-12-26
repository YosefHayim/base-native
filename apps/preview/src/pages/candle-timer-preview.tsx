import { CandleTimer } from 'base-native/candle-timer'

import copy from '@/copy/candle-timer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CandleTimerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.marksNote} title={copy.marksTitle}>
        <SampleCase api={copy.quartersApi} name={copy.quartersName} span="half">
          <CandleTimer label={copy.quartersLabel} seconds={2700} />
        </SampleCase>

        <SampleCase api={copy.breadApi} name={copy.breadName} span="half">
          <CandleTimer
            defaultRunning
            defaultSecondsLeft={1080}
            label={copy.breadLabel}
            marks={copy.breadMarks}
            seconds={2400}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.lookNote} title={copy.lookTitle}>
        <SampleCase api={copy.brandApi} name={copy.brandName} span="half">
          <CandleTimer
            defaultRunning
            label={copy.brandLabel}
            seconds={1200}
            showTime={false}
            variant="brand"
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <CandleTimer
            defaultSecondsLeft={150}
            label={copy.smallLabel}
            seconds={300}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
