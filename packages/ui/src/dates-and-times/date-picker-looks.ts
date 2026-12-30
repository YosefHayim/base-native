// The looks that date-picker.tsx gives to the pieces of its picker.
import { createContext, useContext } from 'react'
import type { createDatePickerStyles } from './date-picker'

export type DatePickerLooks = ReturnType<typeof createDatePickerStyles>

export const SharedDatePickerLooks = createContext<DatePickerLooks | null>(null)

export function useDatePickerLooks() {
  const looks = useContext(SharedDatePickerLooks)

  if (looks == null) {
    throw new Error('A piece of the date picker is used outside a DatePicker.')
  }

  return looks
}
