import { Calendar } from 'base-native/calendar'
import { useState } from 'react'
import copy from '@/copy/calendar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ChosenSpan {
  from: Date | null
  to: Date | null
}

const firstDay = new Date(2027, 4, 12)
const lastDay = new Date(2027, 4, 15)

function SingleCalendar() {
  const [selectedDay, setSelectedDay] = useState(firstDay)

  function handleDaySelect(day: Date) {
    setSelectedDay(day)
  }

  return (
    <Calendar
      entrance="none"
      onValueChange={handleDaySelect}
      value={selectedDay}
    />
  )
}

function RangeCalendar() {
  const [selectedSpan, setSelectedSpan] = useState<ChosenSpan>({
    from: firstDay,
    to: lastDay,
  })

  function handleSpanSelect(span: ChosenSpan) {
    setSelectedSpan(span)
  }

  return (
    <Calendar
      entrance="none"
      mode="range"
      onValueChange={handleSpanSelect}
      value={selectedSpan}
    />
  )
}

export function CalendarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.modesNote} title={copy.modesTitle}>
        <SampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <SingleCalendar />
        </SampleCase>

        <SampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <RangeCalendar />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
