import { writeControlMetadata } from '@/docs/page-metadata'
import { PeekPage } from '@/pages/peek-page'

export function generateMetadata() {
  return writeControlMetadata('Peek')
}

export default function PeekRoute() {
  return <PeekPage />
}
