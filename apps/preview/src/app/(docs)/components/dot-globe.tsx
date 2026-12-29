import copy from '@/copy/dot-globe.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DotGlobePage } from '@/pages/dot-globe-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Dot globe',
    '/components/dot-globe',
    copy.description,
  )
}

export default function DotGlobeRoute() {
  return <DotGlobePage />
}
