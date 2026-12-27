export interface SectionPlace {
  id: string
  title: string
  top: number
  height: number
}

// One piece of the line. From and to are shares of the whole text, 0 to 1.
export interface ReadSection {
  id: string
  title: string
  from: number
  to: number
}

interface PageLengths {
  contentLength: number
  windowLength: number
  sections: readonly SectionPlace[]
}

interface ScrolledPage extends PageLengths {
  scrolled: number
}

interface WayBack {
  // Where someone read before the jump, and where the jump went.
  scrolled: number
  jumpedTo: number
  windowLength: number
}

function sortSections(sections: readonly SectionPlace[]) {
  return [...sections].sort(function byPlace(one, other) {
    return one.top - other.top
  })
}

// What comes after the last section, such as comments, is no part of the text.
export function readTextLength({ contentLength, sections }: PageLengths) {
  let textEnd = 0

  for (const { top, height } of sections) {
    textEnd = Math.max(textEnd, top + height)
  }

  if (textEnd == 0) {
    return contentLength
  }

  return textEnd
}

// 0 at the first word, 1 when the last one is in sight.
export function readScrollShare(page: ScrolledPage) {
  const textLength = readTextLength(page)

  if (page.windowLength <= 0 || textLength <= 0) {
    return 0
  }

  const way = textLength - page.windowLength

  // Everything is in sight, so it's all read.
  if (way <= 1) {
    return 1
  }

  return Math.min(1, Math.max(0, page.scrolled / way))
}

// Every section gets its part of the line, as long as its text is. What stands
// before the first one belongs to it.
export function measureSections(page: PageLengths): readonly ReadSection[] {
  const textLength = readTextLength(page)
  const sections = sortSections(page.sections)

  if (textLength <= 0) {
    return []
  }

  return sections.map(function measureOne({ id, title, top }, place) {
    const next = sections[place + 1]
    let from = top / textLength
    let to = 1

    if (place == 0) {
      from = 0
    }

    if (next != null) {
      to = next.top / textLength
    }

    return { id, title, from, to }
  })
}

export function findSectionAt(
  sections: readonly ReadSection[],
  readShare: number,
): string | null {
  const current = sections.findLast(function hasBegun({ from }) {
    return from <= readShare
  })

  return current?.id ?? null
}

// A way back is only worth it when the jump left the screen.
export function isWorthAWayBack({ scrolled, jumpedTo, windowLength }: WayBack) {
  return Math.abs(jumpedTo - scrolled) > windowLength / 2
}

// The pieces of the line in points, with a gap between them.
export function placePieces(
  sections: readonly ReadSection[],
  length: number,
  gap: number,
) {
  const gaps = Math.max(0, sections.length - 1) * gap
  const paintedLength = Math.max(0, length - gaps)

  return sections.map(function placePiece({ from, to }, place) {
    return {
      start: from * paintedLength + place * gap,
      length: (to - from) * paintedLength,
    }
  })
}
