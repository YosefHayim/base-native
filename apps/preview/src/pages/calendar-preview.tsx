import { Calendar } from 'base-native/calendar'
import { useState } from 'react'
import copy from '@/copy/calendar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { CalendarPair } from '@/pages/calendar-pair'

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

      <SampleGroup note={copy.monthsNote} title={copy.monthsTitle}>
        <SampleCase
          api={copy.openMonthsApi}
          name={copy.openMonthsName}
          span="half"
        >
          <MonthsCalendar />
        </SampleCase>

        <SampleCase api={copy.limitsApi} name={copy.limitsName} span="half">
          <BookingCalendar />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.pairNote} title={copy.pairTitle}>
        <SampleCase api={copy.pairApi} name={copy.pairName} span="full">
          <CalendarPair />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
