export type ScrollFadeOrientation = 'vertical' | 'horizontal'
export type ScrollFadeEdges = 'both' | 'start' | 'end'

interface ScrollLengths {
  contentLength: number
  windowLength: number
}

interface FirstEdge {
  orientation: ScrollFadeOrientation
  isRightToLeft: boolean
}

interface HiddenLength extends ScrollLengths {
  scrolled: number
  countsBackwards: boolean
}

// First is the top or the left side, last is the bottom or the right side.
export interface EdgePair<Edge> {
  first: Edge
  last: Edge
}

// How much of the content is out of sight, however it is scrolled.
export function readScrollRoom({ contentLength, windowLength }: ScrollLengths) {
  const room = contentLength - windowLength

  // Half pixels are left over on many screens. They hide nothing.
  if (windowLength <= 0 || room <= 1) {
    return 0
  }

  return room
}

// Right to left, a browser counts from the right side and below zero. A phone
// always counts from the left side.
export function readHiddenLengths({
  contentLength,
  windowLength,
  scrolled,
  countsBackwards,
}: HiddenLength): EdgePair<number> {
  const room = readScrollRoom({ contentLength, windowLength })
  let hiddenBefore = scrolled

  if (countsBackwards) {
    hiddenBefore = scrolled + room
  }

  // An iPhone can be pulled past its ends.
  hiddenBefore = Math.min(room, Math.max(0, hiddenBefore))

  return { first: hiddenBefore, last: room - hiddenBefore }
}

// The fade grows with what is hidden: nothing hidden is no fade, and from one
// whole fade on it is as strong as it gets.
export function readFadeStrength(hiddenLength: number, fadeSize: number) {
  if (fadeSize <= 0) {
    return 0
  }

  return Math.min(1, Math.max(0, hiddenLength / fadeSize))
}

interface FadeStep {
  // From the edge to the end of the fade.
  place: number
  // How much of the content is covered there.
  cover: number
}

// An even slope looks like a grey bar with a hard end, so this one runs out
// softly.
export const FADE_STEPS: readonly FadeStep[] = [
  { place: 0, cover: 1 },
  { place: 0.2, cover: 0.84 },
  { place: 0.4, cover: 0.55 },
  { place: 0.6, cover: 0.27 },
  { place: 0.8, cover: 0.08 },
  { place: 1, cover: 0 },
]

interface FadeMask {
  orientation: ScrollFadeOrientation
  strength: EdgePair<number>
  fadeSize: number
}

// What a browser keeps of the content: black stays, clear goes.
export function writeFadeMask({ orientation, strength, fadeSize }: FadeMask) {
  if (strength.first == 0 && strength.last == 0) {
    return 'none'
  }

  // From top to bottom, or from left to right.
  let direction = '180deg'

  if (orientation == 'horizontal') {
    direction = '90deg'
  }

  const firstStops = FADE_STEPS.map(function writeStop({ place, cover }) {
    return `${writeInk(cover * strength.first)} ${place * fadeSize}px`
  })
  const lastStops = FADE_STEPS.map(function writeStop({ place, cover }) {
    return `${writeInk(cover * strength.last)} calc(100% - ${place * fadeSize}px)`
  }).reverse()
  const stops = [...firstStops, ...lastStops].join(', ')

  return `linear-gradient(${direction}, ${stops})`
}

function writeInk(cover: number) {
  return `rgba(0, 0, 0, ${1 - cover})`
}

// Two fades never meet in a small window.
export function fitFadeSize(fadeSize: number, windowLength: number) {
  if (windowLength <= 0) {
    return fadeSize
  }

  return Math.min(fadeSize, windowLength / 3)
}

// Start is the top, or the side where the first thing of a row stands.
export function pickFadedEdges(
  edges: ScrollFadeEdges,
  { orientation, isRightToLeft }: FirstEdge,
): EdgePair<boolean> {
  if (edges == 'both') {
    return { first: true, last: true }
  }

  const isTurned = orientation == 'horizontal' && isRightToLeft
  const isFirst = (edges == 'start') != isTurned

  return { first: isFirst, last: isFirst == false }
}
