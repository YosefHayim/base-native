import type { ReactNode } from 'react'
import type { ImageSourcePropType } from 'react-native'
import type { DrawnPerson } from '../../people/people-description'

export interface StorySlide {
  id: string
  label: string
  content?: ReactNode
  source?: ImageSourcePropType
  caption?: string
  seconds?: number
}

export interface Story {
  id: string
  name: string
  avatar?: ReactNode
  // How their drawn face looks without an avatar of your own.
  person?: Partial<DrawnPerson> | undefined
  note?: string
  slides: readonly StorySlide[]
}

export interface FilledStory extends Story {
  slides: readonly [StorySlide, ...StorySlide[]]
}

export type StoryStep = 'earlier' | 'later'
export type StoryDrag = 'turn' | 'pull'
export type OpenSlides = Readonly<Record<string, string>>

interface WithId {
  id: string
}

interface FingerMove {
  across: number
  down: number
}

interface DragEnd {
  distance: number
  milliseconds: number
  size: number
}

interface CardSize {
  width: number
  height: number
}

// A finger that presses still moves a little.
export const PRESS_WOBBLE = 8
const EARLIER_SHARE = 1 / 3
const FAR_ENOUGH_SHARE = 0.25
const FLICK_SPEED = 0.5
const FLICK_DISTANCE = 24
const FREE_CARD_FROM_WIDTH = 600
const FREE_CARD_MARGIN = 32
const FREE_CARD_HEIGHT = 800
const FREE_CARD_RATIO = 9 / 16

// A story without slides has nothing to show.
export function listStoriesWithSlides(stories: readonly Story[]) {
  return stories.filter(hasSlides)
}

function hasSlides(story: Story): story is FilledStory {
  return story.slides.length > 0
}

export function pickBeside<Item extends WithId>(
  items: readonly Item[],
  id: string,
  step: StoryStep,
): Item | undefined {
  const place = items.findIndex(function isTheOne(item) {
    return item.id == id
  })

  if (place == -1) {
    return undefined
  }

  if (step == 'earlier') {
    return items[place - 1]
  }

  return items[place + 1]
}

// A story opens where it was left, then at the first slide nobody saw yet.
export function pickOpenSlide(
  story: FilledStory,
  openSlides: OpenSlides,
  seen: readonly string[],
): StorySlide {
  const leftSlide = story.slides.find(function wasLeftHere(slide) {
    return slide.id == openSlides[story.id]
  })

  if (leftSlide != null) {
    return leftSlide
  }

  const unseenSlide = story.slides.find(function isUnseen(slide) {
    return seen.includes(slide.id) == false
  })

  if (unseenSlide != null) {
    return unseenSlide
  }

  return story.slides[0]
}

export function isStorySeen(story: Story, seen: readonly string[]) {
  return story.slides.every(function isSlideSeen(slide) {
    return seen.includes(slide.id)
  })
}

export function readDrag({ across, down }: FingerMove): StoryDrag | null {
  const acrossDistance = Math.abs(across)

  if (acrossDistance > PRESS_WOBBLE && acrossDistance > Math.abs(down)) {
    return 'turn'
  }

  if (down > PRESS_WOBBLE) {
    return 'pull'
  }

  return null
}

// The distance from the edge where reading starts.
export function readPressStep(distance: number, width: number): StoryStep {
  if (distance < width * EARLIER_SHARE) {
    return 'earlier'
  }

  return 'later'
}

export function isFarEnough({ distance, milliseconds, size }: DragEnd) {
  if (distance > size * FAR_ENOUGH_SHARE) {
    return true
  }

  const speed = distance / Math.max(milliseconds, 1)

  return distance > FLICK_DISTANCE && speed > FLICK_SPEED
}

// A phone gives the whole screen, a wide window a card as high as a phone.
export function pickCardSize({ width, height }: CardSize): CardSize | null {
  if (width < FREE_CARD_FROM_WIDTH) {
    return null
  }

  const roomyHeight = height - FREE_CARD_MARGIN * 2
  const cardHeight = Math.min(roomyHeight, FREE_CARD_HEIGHT)

  return {
    width: Math.round(cardHeight * FREE_CARD_RATIO),
    height: Math.round(cardHeight),
  }
}
