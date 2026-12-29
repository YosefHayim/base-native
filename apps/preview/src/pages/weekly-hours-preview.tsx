import { WeeklyHours } from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function WeeklyHoursPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.changeNote} title={copy.changeTitle}>
        <SampleCase api={copy.mondayApi} name={copy.mondayName} span="half">
          <WeeklyHours
            clock={24}
            defaultValue={copy.salonHours}
            entrance="none"
            weekStartsOn="monday"
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <WeeklyHours
            disabled
            defaultValue={copy.salonHours}
            entrance="none"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.readNote} title={copy.readTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <WeeklyHours
            readOnly
            clock={24}
            entrance="none"
            now={TUESDAY_AFTERNOON}
            value={copy.salonHours}
          />
        </SampleCase>

        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <WeeklyHours
            readOnly
            clock={12}
            entrance="none"
            now={TUESDAY_BREAK}
            value={copy.salonHours}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.clearNote} title={copy.clearTitle}>
        <SampleCase api={copy.problemApi} name={copy.problemName} span="half">
          <WeeklyHours defaultValue={copy.problemHours} entrance="none" />
        </SampleCase>

        <SampleCase api={copy.alwaysApi} name={copy.alwaysName} span="half">
          <WeeklyHours
            readOnly
            entrance="none"
            now={TUESDAY_AFTERNOON}
            value={dayAndNight}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
