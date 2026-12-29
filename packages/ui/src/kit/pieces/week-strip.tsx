import { useState } from 'react'
import { WeekStrip } from 'touchmade/week-strip'

export function WeekStripPiece() {
  const [chosenDay, setChosenDay] = useState(function readToday() {
    return new Date()
  })

  return <WeekStrip value={chosenDay} onValueChange={setChosenDay} />
}
