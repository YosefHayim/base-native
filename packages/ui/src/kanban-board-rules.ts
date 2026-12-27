export interface KanbanCard {
  id: string
  columnId: string
  label: string
  description?: string
}

export interface KanbanColumn {
  id: string
  label: string
  // The most cards it takes. A full column refuses another one.
  limit?: number
}

export interface CardSize {
  width: number
  height: number
}

export type CardHeights = ReadonlyMap<string, CardSize>

export interface CardSpot {
  columnId: string
  index: number
}

export interface CardPlace {
  start: number
  top: number
}

interface CardMove<Card> {
  cards: readonly Card[]
  id: string
  spot: CardSpot
}

interface BoardContent {
  columns: readonly KanbanColumn[]
  cards: readonly KanbanCard[]
}

interface BoardPlaces extends BoardContent {
  heights: CardHeights
  columnStep: number
}

interface CarriedCard extends BoardPlaces {
  id: string
  carried: CardPlace
}

interface CardStep extends BoardContent {
  id: string
  spot: CardSpot
  direction: 'up' | 'down' | 'before' | 'after'
}

interface CarriedEdges {
  spaceBefore: number
  spaceAfter: number
  movedAcross: number
}

export const CARD_GAP = 8
export const COLUMN_GAP = 12
export const COLUMN_PADDING = 8
export const COLUMN_HEADING = 44

// What a card counts for until it was measured, as on a server.
const EXPECTED_CARD_HEIGHT = 64
const TURN_EDGE = 8

export function listColumnCards<Card extends KanbanCard>(
  cards: readonly Card[],
  columnId: string,
): Card[] {
  return cards.filter(function isInColumn(card) {
    return card.columnId == columnId
  })
}

export function findSpot(
  cards: readonly KanbanCard[],
  id: string,
): CardSpot | null {
  const wantedCard = cards.find(function isWanted(card) {
    return card.id == id
  })

  if (wantedCard == null) {
    return null
  }

  const columnCards = listColumnCards(cards, wantedCard.columnId)

  const index = columnCards.findIndex(function isWanted(card) {
    return card.id == id
  })

  return { columnId: wantedCard.columnId, index }
}

export function moveCard<Card extends KanbanCard>({
  cards,
  id,
  spot,
}: CardMove<Card>): Card[] {
  const movedCard = cards.find(function isMoved(card) {
    return card.id == id
  })

  if (movedCard == null) {
    return [...cards]
  }

  const otherCards = cards.filter(function staysBehind(card) {
    return card.id != id
  })

  const landedCard = { ...movedCard, columnId: spot.columnId }
  const cardBelow = listColumnCards(otherCards, spot.columnId)[spot.index]

  if (cardBelow == null) {
    return [...otherCards, landedCard]
  }

  const nextCards = [...otherCards]

  nextCards.splice(otherCards.indexOf(cardBelow), 0, landedCard)

  return nextCards
}

export function isColumnFull({
  column,
  cards,
}: {
  column: KanbanColumn
  cards: readonly KanbanCard[]
}): boolean {
  if (column.limit == null) {
    return false
  }

  return listColumnCards(cards, column.id).length >= column.limit
}

// A card can always go back to its own column, also when that one is full.
export function listOpenColumns(
  { columns, cards }: BoardContent,
  id: string,
): KanbanColumn[] {
  const otherCards = cards.filter(function isOther(card) {
    return card.id != id
  })

  return columns.filter(function takesAnother(column) {
    return isColumnFull({ column, cards: otherCards }) == false
  })
}

export function measurePlaces({
  columns,
  cards,
  heights,
  columnStep,
}: BoardPlaces): Map<string, CardPlace> {
  const places = new Map<string, CardPlace>()

  for (const [columnIndex, column] of columns.entries()) {
    const start = columnIndex * columnStep + COLUMN_PADDING
    let top = COLUMN_HEADING

    for (const card of listColumnCards(cards, column.id)) {
      places.set(card.id, { start, top })
      top += readCardHeight(heights, card.id) + CARD_GAP
    }
  }

  return places
}

export function measureBoardHeight({
  columns,
  cards,
  heights,
}: Omit<BoardPlaces, 'columnStep'>): number {
  let tallestStack = 0

  for (const column of columns) {
    let stackHeight = 0

    for (const card of listColumnCards(cards, column.id)) {
      stackHeight += readCardHeight(heights, card.id) + CARD_GAP
    }

    tallestStack = Math.max(tallestStack, stackHeight)
  }

  // There is always room for one more card, so there is a place to drop it.
  return COLUMN_HEADING + Math.max(tallestStack, EXPECTED_CARD_HEIGHT)
}

// Every place the card may land is tried, and the closest one wins. A full
// column is never tried, so the gap stays where the card would really go.
export function pickLandingSpot({
  columns,
  cards,
  heights,
  columnStep,
  id,
  carried,
}: CarriedCard): CardSpot | null {
  let landingSpot = findSpot(cards, id)
  let smallestDistance = Number.POSITIVE_INFINITY

  const otherCards = cards.filter(function isOther(card) {
    return card.id != id
  })

  for (const column of listOpenColumns({ columns, cards }, id)) {
    const columnStart = columns.indexOf(column) * columnStep + COLUMN_PADDING
    const distanceAcross = Math.abs(columnStart - carried.start)
    let top = COLUMN_HEADING

    const heightsAbove = [0]

    for (const card of listColumnCards(otherCards, column.id)) {
      heightsAbove.push(readCardHeight(heights, card.id) + CARD_GAP)
    }

    for (const [index, heightAbove] of heightsAbove.entries()) {
      top += heightAbove

      // The column under the card matters far more than the height in it.
      const distance = distanceAcross * 1000 + Math.abs(top - carried.top)

      if (distance < smallestDistance) {
        smallestDistance = distance
        landingSpot = { columnId: column.id, index }
      }
    }
  }

  return landingSpot
}

export function stepSpot({
  columns,
  cards,
  id,
  spot,
  direction,
}: CardStep): CardSpot {
  const otherCards = cards.filter(function isOther(card) {
    return card.id != id
  })

  const lastIndex = listColumnCards(otherCards, spot.columnId).length

  if (direction == 'up') {
    return { ...spot, index: Math.max(spot.index - 1, 0) }
  }

  if (direction == 'down') {
    return { ...spot, index: Math.min(spot.index + 1, lastIndex) }
  }

  const nextColumn = findOpenNeighbour({ columns, cards, id, spot, direction })

  if (nextColumn == null) {
    return spot
  }

  const nextLastIndex = listColumnCards(otherCards, nextColumn.id).length

  return {
    columnId: nextColumn.id,
    index: Math.min(spot.index, nextLastIndex),
  }
}

function findOpenNeighbour({
  columns,
  cards,
  id,
  spot,
  direction,
}: CardStep): KanbanColumn | undefined {
  const openColumns = listOpenColumns({ columns, cards }, id)

  const columnIndex = columns.findIndex(function isCurrent(column) {
    return column.id == spot.columnId
  })

  if (direction == 'after') {
    return openColumns.find(function isLater(column) {
      return columns.indexOf(column) > columnIndex
    })
  }

  return openColumns.findLast(function isEarlier(column) {
    return columns.indexOf(column) < columnIndex
  })
}

// At which edge of the screen the board should turn to the next column. Only a
// card on its way to an edge counts, not one that was lifted there.
export function pickTurn({
  spaceBefore,
  spaceAfter,
  movedAcross,
}: CarriedEdges): 'before' | 'after' | null {
  if (movedAcross < 0 && spaceBefore < TURN_EDGE) {
    return 'before'
  }

  if (movedAcross > 0 && spaceAfter < TURN_EDGE) {
    return 'after'
  }

  return null
}

export function readCardHeight(heights: CardHeights, id: string): number {
  return heights.get(id)?.height ?? EXPECTED_CARD_HEIGHT
}

// In a narrower column the words wrap onto more lines, so a height taken at
// another width would let the next card cover this one.
export function isMeasuredAtWidth(
  size: CardSize | undefined,
  width: number,
): boolean {
  if (size == null) {
    return false
  }

  return Math.abs(size.width - width) < 1
}

export interface KanbanMove {
  step: 'resting' | 'lifted' | 'moved' | 'placed' | 'returned'
  label: string
  columnLabel: string
  position: number
  count: number
}

export function describeCardMove({
  step,
  label,
  columnLabel,
  position,
  count,
}: KanbanMove): string {
  const place = `${columnLabel}, ${position} of ${count}`

  switch (step) {
    case 'resting':
      return `${label}, ${place}`

    case 'lifted':
      return `Picked up ${label}, ${place}`

    case 'moved':
      return `Moved to ${place}`

    case 'placed':
      return `Put down ${label}, ${place}`

    case 'returned':
      return `${label} is back in ${place}`
  }
}
