import { KanbanBoard } from 'base-native/kanban-board'
import { StyleSheet } from 'react-native'

import copy from '@/copy/kanban-board.json'

export function KanbanBoardSample() {
  return (
    <KanbanBoard
      columns={copy.sampleColumns}
      columnWidth={100}
      defaultCards={copy.sampleCards}
      label={copy.sampleLabel}
      style={looks.board}
    />
  )
}

const looks = StyleSheet.create({
  board: {
    width: 212,
    alignSelf: 'center',
  },
})
