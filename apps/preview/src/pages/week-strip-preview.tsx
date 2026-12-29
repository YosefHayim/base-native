import { WeekStrip } from 'touchmade/week-strip'

import copy from '@/copy/week-strip.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const chosenDay = new Date(2027, 2, 31)
const firstDay = new Date(2027, 2, 30)
const lastDay = new Date(2027, 3, 9)

const marks = [
  { date: new Date(2027, 2, 29), count: 1 },
  { date: new Date(2027, 2, 31), count: 2 },
  { date: new Date(2027, 3, 2), count: 3 },
]

export function WeekStripPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.marksApi} name={copy.marksName} span="half">
          <WeekStrip defaultValue={chosenDay} marks={marks} />
        </SampleCase>

        <SampleCase api={copy.limitsApi} name={copy.limitsName} span="half">
          <WeekStrip
            defaultValue={chosenDay}
            maxDate={lastDay}
            minDate={firstDay}
          />
        </SampleCase>

        <SampleCase api={copy.startApi} name={copy.startName} span="half">
          <WeekStrip defaultValue={chosenDay} weekStartsOn={0} />
        </SampleCase>

        <SampleCase api={copy.localeApi} name={copy.localeName} span="half">
          <WeekStrip
            defaultValue={chosenDay}
            locale="pt-PT"
            words={{
              nextWeek: copy.localeNext,
              previousWeek: copy.localePrevious,
            }}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
