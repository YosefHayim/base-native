import type { ImageCrop } from 'touchmade/image-cropper-crop'
import type { TimeSlot } from 'touchmade/time-slots'

import { pickPlace } from '@/pricing/pick-place'
import salon from './salon.json'

export type PaintedPhoto =
  'cut' | 'color' | 'dryer' | 'bottles' | 'towels' | 'mirror'

// A painted photo wears the color of the business. An own one is a file of the
// visitor, and it never leaves the browser.
export type ServicePhoto =
  | { kind: 'painted'; name: PaintedPhoto }
  | { kind: 'own'; address: string; ratio: number }

export interface ServicePicture {
  photo: ServicePhoto
  // Null shows the whole photo.
  crop: ImageCrop | null
}

export interface Service {
  name: string
  minutes: number
  price: number
  deposit: number
  picture: ServicePicture | null
}

export interface BookedVisit {
  client: string
  service: Service
  start: Date
}

// Both times are minutes after midnight.
export interface Visit {
  client: string
  service: Service
  from: number
  to: number
}

export const salonZone = salon.zone
export const clientName = salon.clientName
export const firstStart = new Date(salon.firstStart)

export const paintedPhotos = salon.photos as readonly PaintedPhoto[]

export const firstServices: readonly Service[] = salon.services.map(
  function addPicture({ name, minutes, price, deposit, photo }) {
    const painted = { kind: 'painted' as const, name: photo as PaintedPhoto }

    return {
      name,
      minutes,
      price,
      deposit,
      picture: { photo: painted, crop: null },
    }
  },
)

export const staff = salon.staff.map(function readPerson(person) {
  return { ...person, firstFree: new Date(person.firstFree) }
})

export const openDates = salon.days.map(function readOpenDate(day) {
  return day.date
})

export function readMinutes(clockTime: string) {
  const [hours, minutes] = clockTime.split(':')

  return Number(hours) * 60 + Number(minutes)
}

export function readDate(start: Date) {
  return start.toISOString().slice(0, 10)
}

export function readStartMinute(start: Date) {
  return start.getUTCHours() * 60 + start.getUTCMinutes()
}

export function listVisits(
  date: string,
  services: readonly Service[],
  storyVisit: BookedVisit | null,
): Visit[] {
  const visits = listEarlierVisits(date, services)

  if (storyVisit != null && readDate(storyVisit.start) == date) {
    const from = readStartMinute(storyVisit.start)

    visits.push({
      client: storyVisit.client,
      service: storyVisit.service,
      from,
      to: from + storyVisit.service.minutes,
    })
  }

  return visits.sort(function byTime(first, second) {
    return first.from - second.from
  })
}

// The visits that were in the diary before the client of the story came.
function listEarlierVisits(date: string, services: readonly Service[]) {
  const openDay = salon.days.find(function isDate(day) {
    return day.date == date
  })

  if (openDay == null) {
    return []
  }

  return openDay.visits.map(function readVisit(visit): Visit {
    const service = pickPlace(services, visit.service)
    const from = readMinutes(visit.from)

    return { client: visit.client, service, from, to: from + service.minutes }
  })
}

// A time is free when the whole service fits before the next visit.
export function listOfferedSlots(
  service: Service,
  services: readonly Service[],
  storyVisit: BookedVisit | null,
): TimeSlot[] {
  const slots: TimeSlot[] = []

  for (const date of openDates) {
    const visits = listVisits(date, services, storyVisit)

    for (const clockTime of salon.offeredTimes) {
      const from = readMinutes(clockTime)
      const to = from + service.minutes

      const isTaken = visits.some(function isInTheWay(visit) {
        return visit.from < to && visit.to > from
      })

      slots.push({
        start: new Date(`${date}T${clockTime}:00Z`),
        taken: isTaken,
      })
    }
  }

  return slots
}
