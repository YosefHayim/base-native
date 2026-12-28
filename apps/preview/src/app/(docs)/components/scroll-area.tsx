import copy from '@/copy/scroll-area.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ScrollAreaPage } from '@/pages/scroll-area-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Scroll area',
    '/components/scroll-area',
    copy.description,
  )
}

export default function ScrollAreaRoute() {
  return <ScrollAreaPage />
}
