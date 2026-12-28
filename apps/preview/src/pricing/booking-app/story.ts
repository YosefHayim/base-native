import type { Business } from '@/pricing/business'

import { pickPlace } from '@/pricing/pick-place'
import {
  type BookedVisit,
  clientName,
  firstServices,
  firstStart,
  type Service,
  type ServicePicture,
  staff,
} from './salon'

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000

// What the visitor did in the app so far. One visit runs through all of the
// screens, so what is chosen on one of them is true on all the later ones.
export interface Story {
  services: readonly Service[]
  servicePlace: number
  staffId: string
  start: Date
  // The service whose picture the owner is changing.
  editedPlace: number
}

export type StoryStep =
  | { kind: 'service chosen'; place: number }
  | { kind: 'person chosen'; staffId: string }
  | { kind: 'time chosen'; start: Date }
  | { kind: 'price changed'; place: number; price: number }
  | { kind: 'picture opened'; place: number }
  | { kind: 'picture changed'; place: number; picture: ServicePicture | null }

// What every screen of the row gets. The buttons of a screen that stands in the
// middle lead to the next one, as in the finished app.
export interface AppScreenProps {
  business: Business
  story: Story
  onStep: (step: StoryStep) => void
  onNext: () => void
  onBack: () => void
}

export const firstStory: Story = {
  services: firstServices,
  servicePlace: 0,
  staffId: pickPlace(staff, 0).id,
  start: firstStart,
  editedPlace: 0,
}

export function goOnWithStory(story: Story, step: StoryStep): Story {
  if (step.kind == 'service chosen') {
    // A longer service may not fit where the shorter one stood.
    return {
      ...story,
      servicePlace: step.place,
      start: findPerson(story.staffId).firstFree,
    }
  }

  if (step.kind == 'person chosen') {
    return {
      ...story,
      staffId: step.staffId,
      start: findPerson(step.staffId).firstFree,
    }
  }

  if (step.kind == 'time chosen') {
    return { ...story, start: step.start }
  }

  if (step.kind == 'picture opened') {
    return { ...story, editedPlace: step.place }
  }

  const services = story.services.map(function changeService(service, place) {
    if (place != step.place) {
      return service
    }

    if (step.kind == 'price changed') {
      return { ...service, price: step.price }
    }

    return { ...service, picture: step.picture }
  })

  return { ...story, services }
}

export function pickVisitService(story: Story) {
  return pickPlace(story.services, story.servicePlace)
}

export function readBookedVisit(story: Story): BookedVisit {
  return {
    client: clientName,
    service: pickVisitService(story),
    start: story.start,
  }
}

// Whoever takes "Whoever is free first" gets the first person of the salon.
export function findPerson(staffId: string) {
  const person = staff.find(function hasId({ id }) {
    return id == staffId
  })

  return person ?? pickPlace(staff, 0)
}

const weekdayFormat = makeFormat({ weekday: 'long' })
const shortWeekdayFormat = makeFormat({ weekday: 'short' })
const dateFormat = makeFormat({ month: 'long', day: 'numeric' })
const shortDateFormat = makeFormat({ month: 'short', day: 'numeric' })

// The salon has one clock, wherever the visitor of the page is.
function makeFormat(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' })
}

export function writePrice(dollars: number) {
  return `$${dollars.toLocaleString('en-US')}`
}

export function writeWeekday(date: Date) {
  return weekdayFormat.format(date)
}

export function writeShortWeekday(date: Date) {
  return shortWeekdayFormat.format(date)
}

export function writeShortDate(date: Date) {
  return shortDateFormat.format(date)
}

export function writeTime(start: Date) {
  return start.toISOString().slice(11, 16)
}

export function writeVisitDate(start: Date) {
  return `${writeShortWeekday(start)} ${dateFormat.format(start)}, ${writeTime(start)}`
}

export function writeDayBefore(start: Date) {
  const dayBefore = new Date(start.getTime() - DAY_MILLISECONDS)

  return `${writeWeekday(dayBefore)}, ${dateFormat.format(dayBefore)}`
}

// The same day for parts that show the calendar of the visitor's own time zone.
export function readCalendarDay(start: Date) {
  return new Date(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate(),
  )
}

export function writePriceLater({ price, deposit }: Service) {
  return writePrice(Math.max(0, price - deposit))
}

// Fills in the facts of the visit.
export function writeStory(sentence: string, story: Story) {
  const service = pickVisitService(story)
  const dayBefore = new Date(story.start.getTime() - DAY_MILLISECONDS)
  const [firstName = clientName] = clientName.split(' ')

  return sentence
    .replace('{service}', service.name)
    .replace('{staff}', findPerson(story.staffId).name)
    .replace('{weekday}', writeWeekday(story.start))
    .replace('{dayBefore}', writeWeekday(dayBefore))
    .replace('{time}', writeTime(story.start))
    .replace('{deposit}', writePrice(service.deposit))
    .replace('{minutes}', String(service.minutes))
    .replace('{price}', writePrice(service.price))
    .replace('{name}', firstName)
}

export function doNothing() {}
