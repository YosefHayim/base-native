import { keepBetween } from '../../device/keep-between'

export interface DocumentPage {
  id: string
  // In any unit, such as the points of a PDF. Only the shape counts.
  width: number
  height: number
}

export interface DocumentHit {
  id: string
  pageNumber: number
  // Where the words stand on their page, as shares from 0 to 1.
  place: { across: number; down: number; width: number; height: number }
}

export interface PlacedPage {
  page: DocumentPage
  pageNumber: number
  top: number
  width: number
  height: number
}

export interface PageLayout {
  pages: readonly PlacedPage[]
  width: number
  height: number
}

// A spot in the document that stays the same however large it is shown.
export interface ReadingPlace {
  pageNumber: number
  share: number
}

interface PageRoom {
  pages: readonly DocumentPage[]
  // What the widest page fills at a zoom of 1.
  width: number
  zoom: number
}

export const PAGE_GAP = 12
export const LEAST_SIDE_ROOM = 14
export const LEAST_ZOOM = 0.5
const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 6, 8]

export function layOutPages({ pages, width, zoom }: PageRoom): PageLayout {
  const pageWidths = pages.map(function readWidth(page) {
    return page.width
  })
  const widestPage = Math.max(...pageWidths, 1)
  const scale = (width * zoom) / widestPage
  const placedPages: PlacedPage[] = []
  let top = PAGE_GAP

  for (const [position, page] of pages.entries()) {
    const height = page.height * scale

    placedPages.push({
      page,
      pageNumber: position + 1,
      top,
      width: page.width * scale,
      height,
    })

    top += height + PAGE_GAP
  }

  return { pages: placedPages, width: width * zoom, height: top }
}

// The gap under a page still belongs to it.
export function readPlace(layout: PageLayout, offset: number): ReadingPlace {
  const pageAbove = layout.pages.findLast(function startsAbove({ top }) {
    return top <= offset
  })
  const page = pageAbove ?? layout.pages[0]

  if (page == null) {
    return { pageNumber: 1, share: 0 }
  }

  const share = (offset - page.top) / page.height

  return { pageNumber: page.pageNumber, share: Math.min(share, 1) }
}

export function readOffset(layout: PageLayout, place: ReadingPlace): number {
  const page = layout.pages[place.pageNumber - 1]

  if (page == null) {
    return 0
  }

  return page.top + page.height * place.share
}

export interface DeskPoint {
  across: number
  down: number
}

interface SizeChange {
  layout: PageLayout
  nextLayout: PageLayout
  offset: DeskPoint
  // The point in the window at which the words must not move.
  focus: DeskPoint
  windowWidth: number
}

// Where to scroll to, so the same words stand at the same point after the pages
// have become larger or smaller.
export function keepWordsInPlace({
  layout,
  nextLayout,
  offset,
  focus,
  windowWidth,
}: SizeChange): DeskPoint {
  const place = readPlace(layout, offset.down + focus.down)
  const down = readOffset(nextLayout, place) - focus.down

  const acrossPages =
    offset.across + focus.across - readSideRoom(layout, windowWidth)
  const nextAcrossPages = (acrossPages / layout.width) * nextLayout.width
  const across =
    nextAcrossPages + readSideRoom(nextLayout, windowWidth) - focus.across

  return { across: Math.max(across, 0), down: Math.max(down, 0) }
}

// The desk beside the pages. Small pages stand in the middle of it.
export function readSideRoom(layout: PageLayout, windowWidth: number): number {
  return Math.max((windowWidth - layout.width) / 2, LEAST_SIDE_ROOM)
}

interface PageWindow {
  offset: number
  height: number
}

// The page somebody reads: the one in the middle of the window. At the very
// end it is the last one, however short that is.
export function readShownPage(layout: PageLayout, window: PageWindow): number {
  if (window.offset <= 0) {
    return 1
  }

  if (window.offset + window.height >= layout.height - 1) {
    return layout.pages.length
  }

  return readPlace(layout, window.offset + window.height / 2).pageNumber
}

export interface PageRange {
  first: number
  last: number
}

// The pages in the window and half a window around it. All others are only an
// empty room of the right size, so a thousand pages cost as much as three.
export function pickPagesToDraw(
  layout: PageLayout,
  window: PageWindow,
): PageRange {
  const margin = window.height / 2

  return {
    first: readPlace(layout, window.offset - margin).pageNumber,
    last: readPlace(layout, window.offset + window.height + margin).pageNumber,
  }
}

export function limitZoom(zoom: number, maxZoom: number): number {
  return keepBetween(zoom, LEAST_ZOOM, maxZoom)
}

export function stepZoom(zoom: number, direction: 'in' | 'out'): number {
  if (direction == 'in') {
    const nextStep = ZOOM_STEPS.find(function isLarger(step) {
      return step > zoom + 0.01
    })

    return nextStep ?? zoom
  }

  const previousStep = ZOOM_STEPS.findLast(function isSmaller(step) {
    return step < zoom - 0.01
  })

  return previousStep ?? zoom
}

// The search goes on from where somebody reads, not from the first page.
export function pickFirstHit(
  hits: readonly DocumentHit[],
  pageNumber: number,
): DocumentHit | undefined {
  const nextHit = hits.find(function isAhead(hit) {
    return hit.pageNumber >= pageNumber
  })

  return nextHit ?? hits[0]
}

// After the last one comes the first one again.
export function stepHit(
  hits: readonly DocumentHit[],
  hitId: string | undefined,
  step: 1 | -1,
): DocumentHit | undefined {
  const position = hits.findIndex(function hasId(hit) {
    return hit.id == hitId
  })

  if (position < 0) {
    return hits[0]
  }

  const nextPosition = (position + step + hits.length) % hits.length

  return hits[nextPosition]
}

export function countHitsByPage(
  hits: readonly DocumentHit[],
): ReadonlyMap<number, number> {
  const counts = new Map<number, number>()

  for (const hit of hits) {
    const count = counts.get(hit.pageNumber) ?? 0

    counts.set(hit.pageNumber, count + 1)
  }

  return counts
}

// A document with no pages yet counts as standing at its first one.
export function limitPage(pageNumber: number, pageCount: number): number {
  const lastPage = Math.max(pageCount, 1)

  return keepBetween(pageNumber, 1, lastPage)
}

// 900 in a document of 24 pages leads to the last one. Words lead nowhere.
export function readTypedPage(
  typedText: string,
  pageCount: number,
): number | null {
  const typedNumber = Number.parseInt(typedText, 10)

  if (Number.isNaN(typedNumber) || pageCount == 0) {
    return null
  }

  return limitPage(typedNumber, pageCount)
}
