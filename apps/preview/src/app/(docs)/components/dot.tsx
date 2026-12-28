import copy from '@/copy/dot.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DotPage } from '@/pages/dot-page'

export function generateMetadata() {
  return writeControlMetadata('Dot', '/components/dot', copy.description)
}

export default function DotRoute() {
  return <DotPage />
}
