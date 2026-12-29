import { StyleSheet } from 'react-native'
import { KanbanBoard } from 'touchmade/kanban-board'

import copy from '@/copy/kanban-board.json'

export function KanbanBoardCardPicture() {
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
