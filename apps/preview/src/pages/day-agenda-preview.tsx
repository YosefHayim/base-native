import { type AgendaEvent, DayAgenda } from 'base-native/day-agenda'

import copy from '@/copy/day-agenda.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function DayAgendaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.lengthApi} name={copy.lengthName} span="half">
          <DayAgenda
            defaultEvents={copy.lengthEvents}
            fromHour={9}
            toHour={12}
          />
        </SampleCase>

        <SampleCase api={copy.variantApi} name={copy.variantName} span="half">
          <DayAgenda defaultEvents={VARIANT_EVENTS} fromHour={9} toHour={12} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.dayNote} title={copy.dayTitle}>
        <SampleCase api={copy.crowdApi} name={copy.crowdName} span="half">
          <DayAgenda
            defaultEvents={copy.crowdEvents}
            fromHour={9}
            now={625}
            size="lg"
            toHour={12}
          />
        </SampleCase>

        <SampleCase api={copy.readApi} name={copy.readName} span="half">
          <DayAgenda
            events={copy.readEvents}
            formatTime={writeHalfDayTime}
            fromHour={11}
            size="sm"
            toHour={16}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
