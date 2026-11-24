import { Calendar } from 'base-native/calendar'
import { useState } from 'react'

export function CalendarPreview() {
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  function handleDaySelect(day: Date) {
    setSelectedDay(day)
  }

  return <Calendar onSelect={handleDaySelect} selected={selectedDay} />
}
