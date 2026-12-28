import copy from '@/copy/undo-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { UndoButtonPage } from '@/pages/undo-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Undo button',
    '/components/undo-button',
    copy.description,
  )
}

export default function UndoButtonRoute() {
  return <UndoButtonPage />
}
