// The looks that day-agenda.tsx gives to the pieces of its agenda.
import { createContext, useContext } from 'react'
import type { createStyles } from './day-agenda'

export type DayAgendaLooks = ReturnType<typeof createStyles>

export const SharedDayAgendaLooks = createContext<DayAgendaLooks | null>(null)

export function useDayAgendaLooks() {
  const looks = useContext(SharedDayAgendaLooks)

  if (looks == null) {
    throw new Error('A piece of the day agenda is used outside DayAgenda.')
  }

  return looks
}
