import { SunPath } from 'touchmade/sun-path'

import copy from '@/copy/sun-path.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function SunPathExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.seasonNote} title={copy.seasonTitle}>
        <ExampleCase api={copy.summerApi} name={copy.summerName} span="half">
          <SunPath
            defaultValue={HALF_PAST_FOUR}
            label={copy.helsinkiLabel}
            sunrise={234}
            sunset={1370}
          />
        </ExampleCase>

        <ExampleCase api={copy.winterApi} name={copy.winterName} span="half">
          <SunPath
            defaultValue={HALF_PAST_FOUR}
            label={copy.helsinkiLabel}
            sunrise={564}
            sunset={913}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.marksNote} title={copy.marksTitle}>
        <ExampleCase api={copy.marksApi} name={copy.marksName} span="full">
          <SunPath
            defaultValue={1110}
            label={copy.marksLabel}
            marks={CONCERT_MARKS}
            size="lg"
            style={concertWidth}
            sunrise={362}
            sunset={1271}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stillNote} title={copy.stillTitle}>
        <ExampleCase api={copy.stillApi} name={copy.stillName} span="half">
          <SunPath
            draggable={false}
            formatTime={writeTwelveHourTime}
            label={copy.stillLabel}
            size="sm"
            style={widgetWidth}
            sunrise={420}
            sunset={1092}
            value={1077}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const HALF_PAST_FOUR = 990

const CONCERT_MARKS = [
  { minute: 1140, label: copy.doorsLabel },
  { minute: 1185, label: copy.supportLabel },
  { minute: 1230, label: copy.concertLabel },
]

const concertWidth = { maxWidth: 520 }
const widgetWidth = { maxWidth: 220 }

function writeTwelveHourTime(minute: number): string {
  const hour = Math.floor(minute / 60)
  const shownHour = ((hour + 11) % 12) + 1
  const shownMinute = String(minute % 60).padStart(2, '0')

  if (hour < 12) {
    return `${shownHour}:${shownMinute} am`
  }

  return `${shownHour}:${shownMinute} pm`
}
