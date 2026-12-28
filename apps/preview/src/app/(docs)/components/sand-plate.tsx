import copy from '@/copy/sand-plate.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SandPlatePage } from '@/pages/sand-plate-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sand plate',
    '/components/sand-plate',
    copy.description,
  )
}

export default function SandPlateRoute() {
  return <SandPlatePage />
}
