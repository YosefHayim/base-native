import copy from '@/copy/action-sheet.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ActionSheetPage } from '@/pages/action-sheet-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Action sheet',
    '/components/action-sheet',
    copy.description,
  )
}

export default function ActionSheetRoute() {
  return <ActionSheetPage />
}
