import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Calendar } from 'touchmade/calendar'
import { Card } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

const studioDay = new Date(2027, 3, 6)

export function DayPicker() {
  const styles = useStyles(createStyles)
  const [chosenDay, setChosenDay] = useState(studioDay)

  return (
    <Card entrance="none" style={styles.card}>
      <Calendar
        entrance="none"
        value={chosenDay}
        style={styles.month}
        onValueChange={setChosenDay}
      />
    </Card>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Seven roomy days are almost as wide as a phone.
    card: {
      paddingHorizontal: design.captionGap,
      paddingVertical: design.dialogGap,
    },
    month: {
      alignSelf: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
