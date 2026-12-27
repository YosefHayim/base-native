import { KanbanBoard } from 'base-native/kanban-board'

import copy from '@/copy/kanban-board.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function KanbanBoardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.limitNote} title={copy.limitTitle}>
        <SampleCase api={copy.limitApi} name={copy.limitName} span="full">
          <KanbanBoard
            columnWidth={200}
            columns={copy.limitColumns}
            defaultCards={copy.limitCards}
            label={copy.limitLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
