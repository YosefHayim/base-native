import { keepBetween } from '../../device/keep-between'

export type LivePillLayout = 'resting' | 'compact'

interface PillParts {
  startWidth: number
  titleWidth: number
  descriptionWidth: number
  endWidth: number
}

interface PillSize {
  layout: LivePillLayout
  isOpen: boolean
  cardWidth: number
  closedHeight: number
  headerHeight: number
  detailsHeight: number
  wordsGap: number
  plainEdge: number
}

interface WordsRoom {
  cardWidth: number
  startWidth: number
  endWidth: number
}

// The closed pill is as wide as what it says, and never wider than its place.
export function readPillWidth(parts: PillParts, size: PillSize): number {
  if (size.isOpen) {
    return size.cardWidth
  }

  const titlePart = parts.startWidth + parts.titleWidth

  if (size.layout == 'resting') {
    return Math.min(titlePart + size.plainEdge, size.cardWidth)
  }

  if (parts.descriptionWidth == 0) {
    return Math.min(titlePart + parts.endWidth, size.cardWidth)
  }

  const descriptionPart = size.wordsGap + parts.descriptionWidth

  return Math.min(titlePart + descriptionPart + parts.endWidth, size.cardWidth)
}

export function readPillHeight(size: PillSize): number {
  if (size.isOpen) {
    return size.headerHeight + size.detailsHeight
  }

  return size.closedHeight
}

export function readWordsRoom({
  cardWidth,
  startWidth,
  endWidth,
}: WordsRoom): number {
  return Math.max(cardWidth - startWidth - endWidth, 0)
}

export function keepProgressInRange(progress: number): number {
  return keepBetween(progress, 0, 1)
}
