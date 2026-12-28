import { TimeSlots } from 'touchmade/time-slots'

import { SALON_TIME_ZONE, type SalonVisit, salonSlots } from './salon'

interface SalonSlotsProps {
  visit: SalonVisit
  onVisitChange: (visit: SalonVisit) => void
}

// The kit's component as it comes, with the free times of the salon.
export function SalonSlots({ visit, onVisitChange }: SalonSlotsProps) {
  return (
    <TimeSlots
      clock={24}
      entrance="none"
      onValueChange={function chooseTime(start) {
        onVisitChange({ ...visit, start, isBooked: false })
      }}
      slots={salonSlots}
      timeZone={SALON_TIME_ZONE}
      value={visit.start}
    />
  )
}
