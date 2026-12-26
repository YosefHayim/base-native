import { type AgendaEvent, DayAgenda } from 'base-native/day-agenda'
import { StyleSheet } from 'react-native'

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

export function DayAgendaSample() {
  return (
    <DayAgenda
      events={MORNING}
      fromHour={9}
      now={607}
      size="sm"
      style={looks.agenda}
      toHour={12}
    />
  )
}

const looks = StyleSheet.create({
  agenda: {
    width: 216,
    alignSelf: 'center',
  },
})
