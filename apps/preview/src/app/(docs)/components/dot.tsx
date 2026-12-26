import { writeControlMetadata } from '@/docs/page-metadata'
import { DotPage } from '@/pages/dot-page'

export function generateMetadata() {
  return writeControlMetadata('Dot')
}

export default function DotRoute() {
  return <DotPage />
}
