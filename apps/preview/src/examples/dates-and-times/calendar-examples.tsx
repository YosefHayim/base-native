import { useState } from 'react'
import { Calendar } from 'touchmade/calendar'
import copy from '@/copy/calendar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { CalendarPair } from '@/examples/dates-and-times/calendar-pair'

interface ChosenSpan {
  from: Date | null
  to: Date | null
}

const firstDay = new Date(2027, 4, 12)
const lastDay = new Date(2027, 4, 15)
const firstBookingDay = new Date(2027, 4, 10)
const lastBookingDay = new Date(2027, 8, 20)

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

function MonthsCalendar() {
  const [selectedDay, setSelectedDay] = useState(firstDay)

  return (
    <Calendar
      defaultView="months"
      entrance="none"
      onValueChange={setSelectedDay}
      value={selectedDay}
    />
  )
}

function BookingCalendar() {
  const [selectedDay, setSelectedDay] = useState(firstDay)

  return (
    <Calendar
      captionLayout="dropdown"
      entrance="none"
      maxDate={lastBookingDay}
      minDate={firstBookingDay}
      onValueChange={setSelectedDay}
      value={selectedDay}
    />
  )
}

export function CalendarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.modesNote} title={copy.modesTitle}>
        <ExampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <SingleCalendar />
        </ExampleCase>

        <ExampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <RangeCalendar />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.monthsNote} title={copy.monthsTitle}>
        <ExampleCase
          api={copy.openMonthsApi}
          name={copy.openMonthsName}
          span="half"
        >
          <MonthsCalendar />
        </ExampleCase>

        <ExampleCase api={copy.limitsApi} name={copy.limitsName} span="half">
          <BookingCalendar />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.pairNote} title={copy.pairTitle}>
        <ExampleCase api={copy.pairApi} name={copy.pairName} span="full">
          <CalendarPair />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
