import copy from '@/copy/direction.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DirectionPage } from '@/pages/direction-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Direction',
    '/components/direction',
    copy.description,
  )
}

export default function DirectionRoute() {
  return <DirectionPage />
}
