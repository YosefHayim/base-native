import { TimePicker } from 'base-native/time-picker'

import copy from '@/copy/time-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TimePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.clocksNote} title={copy.clocksTitle}>
        <SampleCase api={copy.twelveApi} name={copy.twelveName} span="half">
          <TimePicker
            clock={12}
            defaultValue="14:30"
            entrance="none"
            label={copy.startLabel}
          />
        </SampleCase>

        <SampleCase api={copy.fullDayApi} name={copy.fullDayName} span="half">
          <TimePicker
            clock={24}
            defaultValue="14:30"
            entrance="none"
            label={copy.startLabel}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <SampleCase api={copy.quarterApi} name={copy.quarterName} span="half">
          <TimePicker
            entrance="none"
            label={copy.appointmentLabel}
            maxTime="12:00"
            minTime="08:00"
            minuteStep={15}
            placeholder={copy.pickupPlaceholder}
          />
        </SampleCase>

        <SampleCase api={copy.nightApi} name={copy.nightName} span="half">
          <TimePicker
            defaultValue="23:00"
            entrance="none"
            label={copy.nightLabel}
            maxTime="06:00"
            minTime="22:00"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
