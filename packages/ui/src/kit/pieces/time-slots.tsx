import { useState } from 'react'
import { TimeSlots } from 'touchmade/time-slots'

const freeHours = [9, 10, 11, 14, 15, 17]
const TAKEN_HOUR = 11

export function TimeSlotsPiece() {
  const [slots] = useState(listSlotsOfTomorrow)

  return <TimeSlots slots={slots} />
}

function listSlotsOfTomorrow() {
  return freeHours.map(function createSlot(hour) {
    const start = new Date()

    start.setDate(start.getDate() + 1)
    start.setHours(hour, 0, 0, 0)

    return { start, taken: hour == TAKEN_HOUR }
  })
}
