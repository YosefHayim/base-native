import { TimePicker } from 'touchmade/time-picker'

import copy from '@/copy/time-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TimePickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.clocksNote} title={copy.clocksTitle}>
        <ExampleCase api={copy.twelveApi} name={copy.twelveName} span="half">
          <TimePicker
            clock={12}
            defaultValue="14:30"
            entrance="none"
            label={copy.startLabel}
          />
        </ExampleCase>

        <ExampleCase api={copy.fullDayApi} name={copy.fullDayName} span="half">
          <TimePicker
            clock={24}
            defaultValue="14:30"
            entrance="none"
            label={copy.startLabel}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <ExampleCase api={copy.quarterApi} name={copy.quarterName} span="half">
          <TimePicker
            entrance="none"
            label={copy.appointmentLabel}
            maxTime="12:00"
            minTime="08:00"
            minuteStep={15}
            placeholder={copy.pickupPlaceholder}
          />
        </ExampleCase>

        <ExampleCase api={copy.nightApi} name={copy.nightName} span="half">
          <TimePicker
            defaultValue="23:00"
            entrance="none"
            label={copy.nightLabel}
            maxTime="06:00"
            minTime="22:00"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
