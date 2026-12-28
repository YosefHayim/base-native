import copy from '@/copy/folded-paper.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FoldedPaperPage } from '@/pages/folded-paper-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Folded paper',
    '/components/folded-paper',
    copy.description,
  )
}

export default function FoldedPaperRoute() {
  return <FoldedPaperPage />
}
