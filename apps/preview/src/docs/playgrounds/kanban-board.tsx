import { KanbanBoard } from 'base-native/kanban-board'

import copy from '@/copy/kanban-board.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const kanbanBoardPlayground = createPlayground({
  control: KanbanBoard,
  apiRows: copy.api,
  importsByPath: { 'base-native/kanban-board': { KanbanBoard } },
  start: (
    <KanbanBoard
      cards={copy.playgroundCards}
      columnWidth={180}
      columns={copy.limitColumns}
      label={copy.limitLabel}
      onCardsChange={changesSetting('cards')}
    />
  ),
  leavesOut: ['defaultCards'],
  kinds: {
    columnWidth: { type: 'number', least: 140, most: 320, step: 20 },
  },
  dataTypes: { cards: 'KanbanCard[]', columns: 'KanbanColumn[]' },
  isWide: true,
})
