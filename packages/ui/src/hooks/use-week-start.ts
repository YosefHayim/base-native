import { readWeekdayNumber } from '../dates-and-times/calendar-days'
import { useLanguage } from '../design/design-provider'

// The first day of a week strip or a streak map: the control's own, or the one
// the app named. Without either it is Monday.
export function useWeekStart(passedWeekday: number | undefined): number {
  const { choices } = useLanguage()

  if (passedWeekday != null) {
    return passedWeekday
  }

  return readWeekdayNumber(choices.weekStartsOn ?? 'monday')
}
