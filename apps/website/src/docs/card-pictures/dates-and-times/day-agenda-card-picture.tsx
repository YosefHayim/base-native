import { StyleSheet } from 'react-native'
import { type AgendaEvent, DayAgenda } from 'touchmade/day-agenda'

import copy from '@/copy/day-agenda.json'

const MORNING: AgendaEvent[] = [
  { id: 'hanna', title: copy.sampleFirst, from: 545, to: 600 },
  {
    id: 'clara',
    title: copy.sampleSecond,
    from: 615,
    to: 690,
    variant: 'primary',
  },
  { id: 'leo', title: copy.sampleThird, from: 630, to: 675 },
]

export function DayAgendaCardPicture() {
  return (
    <DayAgenda
      events={MORNING}
      fromHour={9}
      now={607}
      size="sm"
      style={styles.agenda}
      toHour={12}
    />
  )
}

const styles = StyleSheet.create({
  agenda: {
    width: 216,
    alignSelf: 'center',
  },
})
