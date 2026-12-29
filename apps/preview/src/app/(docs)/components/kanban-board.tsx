import copy from '@/copy/kanban-board.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { kanbanBoardPlayground } from '@/docs/playgrounds/kanban-board'
import { KanbanBoardExamples } from '@/pages/kanban-board-examples'
import { KanbanBoardShowcase } from '@/pages/kanban-board-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/kanban-board',
    copy.description,
  )
}

export default function KanbanBoardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={kanbanBoardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KanbanBoardShowcase />}
      title={copy.title}
    >
      <KanbanBoardExamples />
    </ComponentPage>
  )
}
