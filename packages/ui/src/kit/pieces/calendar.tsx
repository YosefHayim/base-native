import { useState } from 'react'
import { Calendar } from 'touchmade/calendar'

export function CalendarPiece() {
  const [chosenDay, setChosenDay] = useState<Date | null>(null)

  return <Calendar showToday value={chosenDay} onValueChange={setChosenDay} />
}
