import copy from '@/copy/kanban-board.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { KanbanBoardPage } from '@/pages/kanban-board-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Kanban board',
    '/components/kanban-board',
    copy.description,
  )
}

export default function KanbanBoardRoute() {
  return <KanbanBoardPage />
}
