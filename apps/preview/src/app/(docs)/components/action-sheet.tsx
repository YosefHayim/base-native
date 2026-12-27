import { writeControlMetadata } from '@/docs/page-metadata'
import { ActionSheetPage } from '@/pages/action-sheet-page'

export function generateMetadata() {
  return writeControlMetadata('Action sheet', '/components/action-sheet')
}

export default function ActionSheetRoute() {
  return <ActionSheetPage />
}
