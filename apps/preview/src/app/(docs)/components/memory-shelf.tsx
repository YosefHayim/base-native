import { writeControlMetadata } from '@/docs/page-metadata'
import { MemoryShelfPage } from '@/pages/memory-shelf-page'

export function generateMetadata() {
  return writeControlMetadata('Memory shelf', '/components/memory-shelf')
}

export default function MemoryShelfRoute() {
  return <MemoryShelfPage />
}
