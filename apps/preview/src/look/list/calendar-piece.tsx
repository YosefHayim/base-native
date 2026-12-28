import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Calendar } from 'touchmade/calendar'

import { ShowcaseSheet } from '@/docs/showcase-sheet'

const FIRST_STAY = {
  from: new Date(2027, 4, 11),
  to: new Date(2027, 4, 14),
}

interface ChosenDays {
  from: Date | null
  to: Date | null
}

export function CalendarPiece() {
  const [chosenDays, setChosenDays] = useState<ChosenDays>(FIRST_STAY)

  return (
    <ShowcaseSheet>
      <Calendar
        entrance="none"
        mode="range"
        style={looks.calendar}
        value={chosenDays}
        onValueChange={setChosenDays}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  calendar: {
    alignSelf: 'center',
  },
})
