export interface ListRow {
  id: string
  title: string
  description?: string
}

export interface ListSection<Row extends ListRow = ListRow> {
  id: string
  title: string
  rows: readonly Row[]
  // The letter that leads here. The first one of the title when left out.
  letter?: string
}

interface HeaderEntry {
  kind: 'header'
  key: string
  sectionIndex: number
}

interface RowEntry<Row> {
  kind: 'row'
  key: string
  row: Row
  isLastOfSection: boolean
}

export type ListEntry<Row> = HeaderEntry | RowEntry<Row>

export interface EntrySizes {
  rowHeight: number
  headerHeight: number
}

export interface EntryPlace {
  length: number
  offset: number
}

export interface SectionPlaces<Row> {
  entries: readonly ListEntry<Row>[]
  // One for every entry, and for every section, from the top of the first one.
  entryPlaces: readonly EntryPlace[]
  sectionTops: readonly number[]
  headerIndices: readonly number[]
}

interface PushMoment {
  sectionTops: readonly number[]
  sectionIndex: number
  scrolledDown: number
  headerHeight: number
}

// React Native counts what stands above the sections as its first child.
export function listStickyChildren(headerIndices: readonly number[]): number[] {
  return headerIndices.map(function countChildAbove(headerIndex) {
    return headerIndex + 1
  })
}

// Every place is a sum, so a jump to the last of ten thousand rows lands
// exactly without drawing the ones before it.
export function describeSectionPlaces<Row extends ListRow>(
  sections: readonly ListSection<Row>[],
  { rowHeight, headerHeight }: EntrySizes,
): SectionPlaces<Row> {
  const entries: ListEntry<Row>[] = []
  const entryPlaces: EntryPlace[] = []
  const sectionTops: number[] = []
  const headerIndices: number[] = []
  let offset = 0

  for (const [sectionIndex, section] of sections.entries()) {
    sectionTops.push(offset)
    headerIndices.push(entries.length)
    entries.push({ kind: 'header', key: `header-${section.id}`, sectionIndex })
    entryPlaces.push({ length: headerHeight, offset })
    offset += headerHeight

    for (const [rowIndex, row] of section.rows.entries()) {
      entries.push({
        kind: 'row',
        key: `${section.id}-${row.id}`,
        row,
        isLastOfSection: rowIndex == section.rows.length - 1,
      })
      entryPlaces.push({ length: rowHeight, offset })
      offset += rowHeight
    }
  }

  return { entries, entryPlaces, headerIndices, sectionTops }
}

// A search leaves groups without rows. Their headers would stand over nothing.
export function keepSectionsWithRows<Row extends ListRow>(
  sections: readonly ListSection<Row>[],
): readonly ListSection<Row>[] {
  return sections.filter(function hasRows(section) {
    return section.rows.length > 0
  })
}

export function findSectionAt(
  sectionTops: readonly number[],
  scrolledDown: number,
): number | null {
  const place = sectionTops.findLastIndex(function hasBegun(top) {
    return top <= scrolledDown
  })

  if (place == -1) {
    return null
  }

  return place
}

// The next header pushes the standing one up. Zero while it is far away.
export function readHeaderPush({
  sectionTops,
  sectionIndex,
  scrolledDown,
  headerHeight,
}: PushMoment): number {
  const nextTop = sectionTops[sectionIndex + 1]

  if (nextTop == null) {
    return 0
  }

  const roomLeft = nextTop - scrolledDown

  return Math.min(roomLeft - headerHeight, 0)
}

export function readSectionLetter<Row extends ListRow>(
  section: ListSection<Row>,
): string {
  if (section.letter != null) {
    return section.letter
  }

  const [firstLetter = ''] = section.title

  return firstLetter.toLocaleUpperCase()
}
