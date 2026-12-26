import { Dial } from 'base-native/dial'

import copy from '@/copy/dial.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function DialPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.setsNote} title={copy.setsTitle}>
        <SampleCase api={copy.timerApi} name={copy.timerName} span="half">
          <Dial
            defaultValue={25}
            label={copy.timerLabel}
            max={60}
            sweep={360}
            unit={copy.timerUnit}
          />
        </SampleCase>

        <SampleCase api={copy.alarmApi} name={copy.alarmName} span="half">
          <Dial
            defaultValue={435}
            format={writeClock}
            label={copy.alarmLabel}
            max={600}
            min={300}
            step={15}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.feelNote} title={copy.feelTitle}>
        <SampleCase api={copy.fanApi} name={copy.fanName} span="half">
          <Dial
            defaultValue={3}
            label={copy.fanLabel}
            max={6}
            min={1}
            size="sm"
            sweep={200}
          />
        </SampleCase>

        <SampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <Dial
            defaultValue={4}
            disabled
            label={copy.lockedLabel}
            max={8}
            min={1}
            size="sm"
            unit={copy.degreeUnit}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeClock(minutesOfDay: number): string {
  const hours = Math.floor(minutesOfDay / 60)
  const minutes = String(minutesOfDay % 60)

  return `${hours}:${minutes.padStart(2, '0')}`
}
