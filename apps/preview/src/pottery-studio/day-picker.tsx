import { Calendar } from 'base-native/calendar'
import { Card } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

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
