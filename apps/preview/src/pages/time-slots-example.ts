import type { TimeSlot } from 'touchmade/time-slots'

import copy from '@/copy/time-slots.json'

function readMoment(date: string, time: string) {
  return new Date(`${date}T${time}:00Z`)
}

export const lessonSlots = copy.lessonDays.flatMap(function readDay({
  date,
  free,
  taken,
}): TimeSlot[] {
  const freeSlots = free.map(function readFree(time) {
    return { start: readMoment(date, time) }
  })
  const takenSlots = taken.map(function readTaken(time) {
    return { start: readMoment(date, time), taken: true }
  })

  return [...freeSlots, ...takenSlots]
})
