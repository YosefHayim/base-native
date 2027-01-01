import { KanbanBoard } from 'touchmade/kanban-board'

import copy from '@/copy/kanban-board.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function KanbanBoardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.limitNote} title={copy.limitTitle}>
        <ExampleCase api={copy.limitApi} name={copy.limitName} span="full">
          <KanbanBoard
            columnWidth={200}
            columns={copy.limitColumns}
            defaultCards={copy.limitCards}
            label={copy.limitLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
