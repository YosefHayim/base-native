import { type AgendaEvent, DayAgenda } from 'touchmade/day-agenda'

import copy from '@/copy/day-agenda.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const VARIANT_EVENTS: AgendaEvent[] = [
  {
    id: 'review',
    title: copy.variantReview,
    description: copy.variantReviewNote,
    from: 540,
    to: 600,
  },
  {
    id: 'launch',
    title: copy.variantLaunch,
    description: copy.variantLaunchNote,
    from: 600,
    to: 660,
    variant: 'primary',
  },
  {
    id: 'lunch',
    title: copy.variantLunch,
    from: 675,
    to: 720,
    variant: 'outline',
  },
]

export function DayAgendaExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.lengthApi} name={copy.lengthName} span="half">
          <DayAgenda
            defaultEvents={copy.lengthEvents}
            fromHour={9}
            toHour={12}
          />
        </ExampleCase>

        <ExampleCase api={copy.variantApi} name={copy.variantName} span="half">
          <DayAgenda defaultEvents={VARIANT_EVENTS} fromHour={9} toHour={12} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.dayNote} title={copy.dayTitle}>
        <ExampleCase api={copy.crowdApi} name={copy.crowdName} span="half">
          <DayAgenda
            defaultEvents={copy.crowdEvents}
            fromHour={9}
            now={625}
            size="lg"
            toHour={12}
          />
        </ExampleCase>

        <ExampleCase api={copy.readApi} name={copy.readName} span="half">
          <DayAgenda
            events={copy.readEvents}
            formatTime={writeHalfDayTime}
            fromHour={11}
            size="sm"
            toHour={16}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeHalfDayTime(minute: number) {
  const hour = Math.floor(minute / 60)
  const minutes = String(minute % 60).padStart(2, '0')

  if (hour < 12) {
    return `${hour}:${minutes} AM`
  }

  if (hour == 12) {
    return `12:${minutes} PM`
  }

  return `${hour - 12}:${minutes} PM`
}
