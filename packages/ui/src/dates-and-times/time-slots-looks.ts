// The looks that time-slots.tsx gives to the pieces of its picker.
import { createContext, useContext } from 'react'
import type { createStyles } from './time-slots'

export type TimeSlotsLooks = ReturnType<typeof createStyles>

export const SharedTimeSlotsLooks = createContext<TimeSlotsLooks | null>(null)

export function useTimeSlotsLooks() {
  const looks = useContext(SharedTimeSlotsLooks)

  if (looks == null) {
    throw new Error('A piece of the time slots is used outside TimeSlots.')
  }

  return looks
}
