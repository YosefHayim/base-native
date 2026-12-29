import type { SharedWords } from '../design/language'
import type { KanbanMove } from './kanban-board-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    kanbanBoard: KanbanBoardWords
  }
}

export interface KanbanBoardWords extends Pick<SharedWords, 'cancel'> {
  fullColumn: string
  emptyColumn: string
  moveUp: string
  moveDown: string
  moveToColumn: (columnLabel: string) => string
  moveCard: (cardLabel: string) => string
  keyboardHint: string
  touchHint: string
  cardPlace: (move: KanbanMove) => string
  cardPickedUp: (move: KanbanMove) => string
  cardMoved: (move: KanbanMove) => string
  cardPutDown: (move: KanbanMove) => string
  cardReturned: (move: KanbanMove) => string
}

export const englishKanbanBoardWords = {
  fullColumn: 'Full',
  emptyColumn: 'Nothing here',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToColumn(columnLabel: string) {
    return `Move to ${columnLabel}`
  },
  // Only heard, with a screen reader.
  moveCard(cardLabel: string) {
    return `Move ${cardLabel}`
  },
  keyboardHint:
    'Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
  touchHint: 'Hold and drag, or use the actions to move it',
  cardPlace({ label, columnLabel, position, count }: KanbanMove) {
    return `${label}, ${columnLabel}, ${position} of ${count}`
  },
  cardPickedUp({ label, columnLabel, position, count }: KanbanMove) {
    return `Picked up ${label}, ${columnLabel}, ${position} of ${count}`
  },
  cardMoved({ columnLabel, position, count }: KanbanMove) {
    return `Moved to ${columnLabel}, ${position} of ${count}`
  },
  cardPutDown({ label, columnLabel, position, count }: KanbanMove) {
    return `Put down ${label}, ${columnLabel}, ${position} of ${count}`
  },
  cardReturned({ label, columnLabel, position, count }: KanbanMove) {
    return `${label} is back in ${columnLabel}, ${position} of ${count}`
  },
}
