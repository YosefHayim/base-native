import { writeControlMetadata } from '@/docs/page-metadata'
import { BottomSheetPage } from '@/pages/bottom-sheet-page'

export function generateMetadata() {
  return writeControlMetadata('Bottom sheet')
}

export default function BottomSheetRoute() {
  return <BottomSheetPage />
}
