import type { Business } from '@/pricing/business'

import { pickPlace } from '@/pricing/pick-place'
import {
  clientName,
  firstServices,
  firstStart,
  type Service,
  staffName,
} from './salon'

// What the visitor did in the app so far. One visit runs through all of the
// screens, so what is chosen on one of them is true on all the later ones.
export interface Story {
  servicePlace: number
  start: Date
}

export type StoryStep =
  | { kind: 'service chosen'; place: number }
  | { kind: 'time chosen'; start: Date }

// What every screen gets. The buttons of a screen lead to the next one, as in
// the finished app.
export interface AppScreenProps {
  business: Business
  story: Story
  onStep: (step: StoryStep) => void
  onNext: () => void
  onBack: () => void
}

export const firstStory: Story = {
  servicePlace: 0,
  start: firstStart,
}

export function goOnWithStory(story: Story, step: StoryStep): Story {
  if (step.kind == 'service chosen') {
    // A longer service may not fit where the shorter one stood.
    return { servicePlace: step.place, start: firstStart }
  }

  return { ...story, start: step.start }
}

export function pickVisitService(story: Story) {
  return pickPlace(firstServices, story.servicePlace)
}

const weekdayFormat = makeFormat({ weekday: 'long' })
const shortWeekdayFormat = makeFormat({ weekday: 'short' })
const dateFormat = makeFormat({ month: 'long', day: 'numeric' })

// The salon has one clock, wherever the visitor of the page is.
function makeFormat(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' })
}

export function writePrice(dollars: number) {
  return `$${dollars.toLocaleString('en-US')}`
}

function writeTime(start: Date) {
  return start.toISOString().slice(11, 16)
}

export function writeVisitDate(start: Date) {
  const weekday = shortWeekdayFormat.format(start)

  return `${weekday} ${dateFormat.format(start)}, ${writeTime(start)}`
}

export function writePriceLater({ price, deposit }: Service) {
  return writePrice(Math.max(0, price - deposit))
}

// Fills in the facts of the visit.
export function writeStory(sentence: string, story: Story) {
  const service = pickVisitService(story)
  const [firstName = clientName] = clientName.split(' ')

  return sentence
    .replace('{staff}', staffName)
    .replace('{weekday}', weekdayFormat.format(story.start))
    .replace('{time}', writeTime(story.start))
    .replace('{deposit}', writePrice(service.deposit))
    .replace('{minutes}', String(service.minutes))
    .replace('{price}', writePrice(service.price))
    .replace('{name}', firstName)
}
