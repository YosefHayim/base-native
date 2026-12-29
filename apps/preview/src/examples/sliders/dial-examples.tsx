import { Dial } from 'touchmade/dial'

import copy from '@/copy/dial.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function DialExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.setsNote} title={copy.setsTitle}>
        <ExampleCase api={copy.timerApi} name={copy.timerName} span="half">
          <Dial
            defaultValue={25}
            label={copy.timerLabel}
            max={60}
            sweep={360}
            unit={copy.timerUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.alarmApi} name={copy.alarmName} span="half">
          <Dial
            defaultValue={435}
            format={writeClock}
            label={copy.alarmLabel}
            max={600}
            min={300}
            step={15}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.feelNote} title={copy.feelTitle}>
        <ExampleCase api={copy.fanApi} name={copy.fanName} span="half">
          <Dial
            defaultValue={3}
            label={copy.fanLabel}
            max={6}
            min={1}
            size="sm"
            sweep={200}
          />
        </ExampleCase>

        <ExampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <Dial
            defaultValue={4}
            disabled
            label={copy.lockedLabel}
            max={8}
            min={1}
            size="sm"
            unit={copy.degreeUnit}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeClock(minutesOfDay: number): string {
  const hours = Math.floor(minutesOfDay / 60)
  const minutes = String(minutesOfDay % 60)

  return `${hours}:${minutes.padStart(2, '0')}`
}
