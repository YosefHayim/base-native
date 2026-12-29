// Where the page is, seen from the list of tabs.
export type PageSide = 'below' | 'right' | 'left'

export interface TabListSize {
  width: number
  height: number
}

// Measured along the list, and from its far edge towards the page.
interface MarkerPlace {
  start: number
  length: number
  depth: number
  thickness: number
}

interface TabOpening {
  start: number
  end: number
  // The far edge of the tab, and the edge that opens to the page.
  top: number
  base: number
  corner: number
  list: TabListSize
  pageSide: PageSide
}

export function readListLength(list: TabListSize, pageSide: PageSide): number {
  if (pageSide == 'below') {
    return list.width
  }

  return list.height
}

export function readListDepth(list: TabListSize, pageSide: PageSide): number {
  if (pageSide == 'below') {
    return list.height
  }

  return list.width
}

export function placeMarker(
  { start, length, depth, thickness }: MarkerPlace,
  list: TabListSize,
  pageSide: PageSide,
) {
  if (pageSide == 'below') {
    return { left: start, top: depth, width: length, height: thickness }
  }

  if (pageSide == 'right') {
    return { left: depth, top: start, width: thickness, height: length }
  }

  return {
    left: list.width - depth - thickness,
    top: start,
    width: thickness,
    height: length,
  }
}

// The open tab as an SVG path. Its foot curves outwards into the page, so the
// tab and the page are one sheet.
export function drawOpenTab(opening: TabOpening): string {
  return `M${readFootStart(opening)} ${drawAroundTab(opening)}Z`
}

// One line along the whole list that climbs over the open tab.
export function drawLineOverTab(opening: TabOpening): string {
  const { base, list, pageSide } = opening
  const lineStart = writePoint(opening, 0, base)
  const lineEnd = writePoint(opening, readListLength(list, pageSide), base)
  const footStart = readFootStart(opening)

  return `M${lineStart} L${footStart} ${drawAroundTab(opening)} L${lineEnd}`
}

function readFootStart(opening: TabOpening): string {
  const { before } = readFeet(opening)

  return writePoint(opening, opening.start - before, opening.base)
}

// The first and the last tab have less room beside them for their feet.
function readFeet({ start, end, corner, list, pageSide }: TabOpening) {
  const roomAfter = readListLength(list, pageSide) - end

  return {
    before: Math.max(Math.min(corner, start), 0),
    after: Math.max(Math.min(corner, roomAfter), 0),
  }
}

function drawAroundTab(opening: TabOpening): string {
  const { start, end, top, base, corner } = opening
  const { before, after } = readFeet(opening)

  function at(along: number, depth: number) {
    return writePoint(opening, along, depth)
  }

  return [
    `Q${at(start, base)} ${at(start, base - before)}`,
    `L${at(start, top + corner)}`,
    `Q${at(start, top)} ${at(start + corner, top)}`,
    `L${at(end - corner, top)}`,
    `Q${at(end, top)} ${at(end, top + corner)}`,
    `L${at(end, base - after)}`,
    `Q${at(end, base)} ${at(end + after, base)}`,
  ].join(' ')
}

function writePoint(
  { list, pageSide }: TabOpening,
  along: number,
  depth: number,
): string {
  if (pageSide == 'below') {
    return `${along} ${depth}`
  }

  if (pageSide == 'right') {
    return `${depth} ${along}`
  }

  return `${list.width - depth} ${along}`
}
