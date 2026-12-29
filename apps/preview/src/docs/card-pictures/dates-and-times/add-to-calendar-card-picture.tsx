import { AddToCalendar } from 'touchmade/add-to-calendar'

import { dinner } from '@/examples/dates-and-times/add-to-calendar-example'

export function AddToCalendarCardPicture() {
  return <AddToCalendar entrance="none" event={dinner} />
}
