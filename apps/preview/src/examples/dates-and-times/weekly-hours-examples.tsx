import { WeeklyHours } from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const TUESDAY_AFTERNOON = new Date(2027, 0, 5, 15, 20)
const TUESDAY_BREAK = new Date(2027, 0, 5, 13, 20)

const dayAndNight = {
  sunday: [copy.wholeDay],
  monday: [copy.wholeDay],
  tuesday: [copy.wholeDay],
  wednesday: [copy.wholeDay],
  thursday: [copy.wholeDay],
  friday: [copy.wholeDay],
  saturday: [copy.wholeDay],
}

export function WeeklyHoursExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.changeNote} title={copy.changeTitle}>
        <ExampleCase api={copy.mondayApi} name={copy.mondayName} span="half">
          <WeeklyHours
            clock={24}
            defaultValue={copy.salonHours}
            entrance="none"
            weekStartsOn="monday"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <WeeklyHours
            disabled
            defaultValue={copy.salonHours}
            entrance="none"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.readNote} title={copy.readTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <WeeklyHours
            readOnly
            clock={24}
            entrance="none"
            now={TUESDAY_AFTERNOON}
            value={copy.salonHours}
          />
        </ExampleCase>

        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <WeeklyHours
            readOnly
            clock={12}
            entrance="none"
            now={TUESDAY_BREAK}
            value={copy.salonHours}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.clearNote} title={copy.clearTitle}>
        <ExampleCase api={copy.problemApi} name={copy.problemName} span="half">
          <WeeklyHours defaultValue={copy.problemHours} entrance="none" />
        </ExampleCase>

        <ExampleCase api={copy.alwaysApi} name={copy.alwaysName} span="half">
          <WeeklyHours
            readOnly
            entrance="none"
            now={TUESDAY_AFTERNOON}
            value={dayAndNight}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
