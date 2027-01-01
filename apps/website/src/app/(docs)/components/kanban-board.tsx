// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { KanbanBoardExamples } from '@/components/lists-and-tables/kanban-board/examples'
import { kanbanBoardPlayground } from '@/components/lists-and-tables/kanban-board/playground'
import { KanbanBoardShowcase } from '@/components/lists-and-tables/kanban-board/showcase'
import copy from '@/components/lists-and-tables/kanban-board/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
