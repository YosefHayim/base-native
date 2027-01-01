import { Avatar } from 'touchmade/avatar'
import { KanbanBoard } from 'touchmade/kanban-board'

import copy from '@/copy/kanban-board.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const kanbanBoardPlayground = createPlayground({
  control: KanbanBoard,
  apiRows: copy.api,
  otherKitParts: [Avatar],
  importsByPath: { 'touchmade/kanban-board': { KanbanBoard } },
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
