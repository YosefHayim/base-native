import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Calendar } from 'touchmade/calendar'
import { Card } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

const studioDay = new Date(2027, 3, 6)

export function DayPicker() {
  const looks = useLooks(describeLooks)
  const [chosenDay, setChosenDay] = useState(studioDay)

  return (
    <Card entrance="none" style={looks.card}>
      <Calendar
        entrance="none"
        value={chosenDay}
        style={looks.month}
        onValueChange={setChosenDay}
      />
    </Card>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // Seven roomy days are almost as wide as a phone.
    card: {
      paddingHorizontal: design.captionGap,
      paddingVertical: design.dialogGap,
    },
    month: {
      alignSelf: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
