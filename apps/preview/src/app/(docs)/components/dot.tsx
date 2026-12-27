import { writeControlMetadata } from '@/docs/page-metadata'
import { DotPage } from '@/pages/dot-page'

export function generateMetadata() {
  return writeControlMetadata('Dot', '/components/dot')
}

export default function DotRoute() {
  return <DotPage />
}
