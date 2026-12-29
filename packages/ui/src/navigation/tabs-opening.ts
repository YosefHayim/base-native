import type { ViewStyle } from 'react-native'

// Where the page is, seen from the list of tabs.
export type PageSide = 'below' | 'right' | 'left'

export interface TabListSize {
  width: number
  height: number
}

// Measured along the list, and from its far edge towards the page.
interface ListPlace {
  start: number
  length: number
  depth: number
  thickness: number
}

interface OpenTabRoom {
  start: number
  end: number
  corner: number
  listLength: number
}

// The open tab, and the two feet that curve from its sides to the edge where
// the page starts.
interface OpenTabParts {
  tab: ViewStyle
  footBefore: ViewStyle
  footAfter: ViewStyle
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

export function placeInList(
  { start, length, depth, thickness }: ListPlace,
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

// The first and the last tab have less room beside them for their feet.
export function readFeet({ start, end, corner, listLength }: OpenTabRoom) {
  return {
    before: Math.max(Math.min(corner, start), 0),
    after: Math.max(Math.min(corner, listLength - end), 0),
  }
}

export function pickRoundCorners(
  pageSide: PageSide,
  corner: number,
): OpenTabParts {
  switch (pageSide) {
    case 'below':
      return {
        tab: { borderTopLeftRadius: corner, borderTopRightRadius: corner },
        footBefore: { borderBottomRightRadius: corner },
        footAfter: { borderBottomLeftRadius: corner },
      }

    case 'right':
      return {
        tab: { borderTopLeftRadius: corner, borderBottomLeftRadius: corner },
        footBefore: { borderBottomRightRadius: corner },
        footAfter: { borderTopRightRadius: corner },
      }

    case 'left':
      return {
        tab: { borderTopRightRadius: corner, borderBottomRightRadius: corner },
        footBefore: { borderBottomLeftRadius: corner },
        footAfter: { borderTopLeftRadius: corner },
      }
  }
}

// The sides that together make one line over the open tab.
export function pickOutline(pageSide: PageSide, width: number): OpenTabParts {
  switch (pageSide) {
    case 'below':
      return {
        tab: {
          borderTopWidth: width,
          borderLeftWidth: width,
          borderRightWidth: width,
        },
        footBefore: { borderBottomWidth: width, borderRightWidth: width },
        footAfter: { borderBottomWidth: width, borderLeftWidth: width },
      }

    case 'right':
      return {
        tab: {
          borderLeftWidth: width,
          borderTopWidth: width,
          borderBottomWidth: width,
        },
        footBefore: { borderRightWidth: width, borderBottomWidth: width },
        footAfter: { borderRightWidth: width, borderTopWidth: width },
      }

    case 'left':
      return {
        tab: {
          borderRightWidth: width,
          borderTopWidth: width,
          borderBottomWidth: width,
        },
        footBefore: { borderLeftWidth: width, borderBottomWidth: width },
        footAfter: { borderLeftWidth: width, borderTopWidth: width },
      }
  }
}
