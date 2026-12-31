// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/kanban-board.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { kanbanBoardPlayground } from '@/docs/playgrounds/lists-and-tables/kanban-board'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { KanbanBoardExamples } from '@/examples/lists-and-tables/kanban-board-examples'
import { KanbanBoardShowcase } from '@/examples/lists-and-tables/kanban-board-showcase'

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
