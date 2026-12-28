import copy from '@/copy/kanban-board.json'
import { ComponentPage } from '@/docs/component-page'
import { kanbanBoardPlayground } from '@/docs/playgrounds/kanban-board'
import { KanbanBoardPreview } from '@/pages/kanban-board-preview'
import { KanbanBoardShowcase } from '@/pages/kanban-board-showcase'

export function KanbanBoardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={kanbanBoardPlayground}
      previewPath="/preview/kanban-board"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KanbanBoardShowcase />}
      title={copy.title}
    >
      <KanbanBoardPreview />
    </ComponentPage>
  )
}
