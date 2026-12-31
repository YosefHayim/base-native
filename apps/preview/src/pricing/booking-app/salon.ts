import type { TimeSlot } from 'touchmade/time-slots'

import { pickPlace } from '@/pricing/pick-place'
import salon from './salon.json'

// A painted photo wears the color of the business.
export type PaintedPhoto = 'cut' | 'color' | 'dryer'

export interface Service {
  name: string
  minutes: number
  price: number
  deposit: number
  photo: PaintedPhoto
}

export const salonZone = salon.zone
export const clientName = salon.clientName
export const staffName = salon.staffName
export const firstStart = new Date(salon.firstStart)

export const firstServices: readonly Service[] = salon.services.map(
  function readService(service) {
    return { ...service, photo: service.photo as PaintedPhoto }
  },
)

// Minutes after midnight.
function readMinutes(clockTime: string) {
  const [hours, minutes] = clockTime.split(':')

  return Number(hours) * 60 + Number(minutes)
}

// A time is free when the whole service fits before the next visit.
export function listOfferedSlots(service: Service): TimeSlot[] {
  const slots: TimeSlot[] = []

  for (const day of salon.days) {
    const takenTimes = day.visits.map(function readTakenTime(visit) {
      const bookedService = pickPlace(firstServices, visit.service)
      const from = readMinutes(visit.from)

      return { from, to: from + bookedService.minutes }
    })

    for (const clockTime of salon.offeredTimes) {
      const from = readMinutes(clockTime)
      const to = from + service.minutes

      const isTaken = takenTimes.some(function isInTheWay(takenTime) {
        return takenTime.from < to && takenTime.to > from
      })

      slots.push({
        start: new Date(`${day.date}T${clockTime}:00Z`),
        taken: isTaken,
      })
    }
  }

  return slots
}
