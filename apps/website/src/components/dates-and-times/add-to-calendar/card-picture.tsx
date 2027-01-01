import { AddToCalendar } from 'touchmade/add-to-calendar'

import { dinner } from './example'

export function AddToCalendarCardPicture() {
  return <AddToCalendar entrance="none" event={dinner} />
}
