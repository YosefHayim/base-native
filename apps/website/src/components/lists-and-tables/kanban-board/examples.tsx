import { KanbanBoard } from 'touchmade/kanban-board'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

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
