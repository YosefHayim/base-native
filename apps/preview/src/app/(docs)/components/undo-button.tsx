import { writeControlMetadata } from '@/docs/page-metadata'
import { UndoButtonPage } from '@/pages/undo-button-page'

export function generateMetadata() {
  return writeControlMetadata('Undo button')
}

export default function UndoButtonRoute() {
  return <UndoButtonPage />
}
