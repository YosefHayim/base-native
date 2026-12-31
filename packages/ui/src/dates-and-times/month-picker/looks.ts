// The looks that month-picker.tsx gives to the pieces of its picker.
import { createContext, useContext } from 'react'
import type { createStyles } from './month-picker'

export type MonthPickerLooks = ReturnType<typeof createStyles>

export const SharedMonthPickerLooks = createContext<MonthPickerLooks | null>(
  null,
)

export function useMonthPickerLooks() {
  const looks = useContext(SharedMonthPickerLooks)

  if (looks == null) {
    throw new Error('A piece of the month picker is used outside MonthPicker.')
  }

  return looks
}
