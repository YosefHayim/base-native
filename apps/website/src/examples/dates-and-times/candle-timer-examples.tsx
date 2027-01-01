import { CandleTimer } from 'touchmade/candle-timer'

import copy from '@/copy/candle-timer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function CandleTimerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.marksNote} title={copy.marksTitle}>
        <ExampleCase
          api={copy.quartersApi}
          name={copy.quartersName}
          span="half"
        >
          <CandleTimer label={copy.quartersLabel} seconds={2700} />
        </ExampleCase>

        <ExampleCase api={copy.breadApi} name={copy.breadName} span="half">
          <CandleTimer
            defaultRunning
            defaultSecondsLeft={1080}
            label={copy.breadLabel}
            marks={copy.breadMarks}
            seconds={2400}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.lookNote} title={copy.lookTitle}>
        <ExampleCase api={copy.brandApi} name={copy.brandName} span="half">
          <CandleTimer
            defaultRunning
            label={copy.brandLabel}
            seconds={1200}
            showTime={false}
            variant="brand"
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <CandleTimer
            defaultSecondsLeft={150}
            label={copy.smallLabel}
            seconds={300}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
