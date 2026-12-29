import { WeekStrip } from 'touchmade/week-strip'

import copy from '@/copy/week-strip.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const chosenDay = new Date(2027, 2, 31)
const firstDay = new Date(2027, 2, 30)
const lastDay = new Date(2027, 3, 9)

const marks = [
  { date: new Date(2027, 2, 29), count: 1 },
  { date: new Date(2027, 2, 31), count: 2 },
  { date: new Date(2027, 3, 2), count: 3 },
]

export function WeekStripExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.marksApi} name={copy.marksName} span="half">
          <WeekStrip defaultValue={chosenDay} marks={marks} />
        </ExampleCase>

        <ExampleCase api={copy.limitsApi} name={copy.limitsName} span="half">
          <WeekStrip
            defaultValue={chosenDay}
            maxDate={lastDay}
            minDate={firstDay}
          />
        </ExampleCase>

        <ExampleCase api={copy.startApi} name={copy.startName} span="half">
          <WeekStrip defaultValue={chosenDay} weekStartsOn={0} />
        </ExampleCase>

        <ExampleCase api={copy.localeApi} name={copy.localeName} span="half">
          <WeekStrip
            defaultValue={chosenDay}
            locale="pt-PT"
            words={{
              nextWeek: copy.localeNext,
              previousWeek: copy.localePrevious,
            }}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
