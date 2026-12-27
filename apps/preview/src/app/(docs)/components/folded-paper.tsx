import { writeControlMetadata } from '@/docs/page-metadata'
import { FoldedPaperPage } from '@/pages/folded-paper-page'

export function generateMetadata() {
  return writeControlMetadata('Folded paper')
}

export default function FoldedPaperRoute() {
  return <FoldedPaperPage />
}
