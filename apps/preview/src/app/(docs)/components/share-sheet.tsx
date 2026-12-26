import { writeControlMetadata } from '@/docs/page-metadata'
import { ShareSheetPage } from '@/pages/share-sheet-page'

export function generateMetadata() {
  return writeControlMetadata('Share sheet')
}

export default function ShareSheetRoute() {
  return <ShareSheetPage />
}
