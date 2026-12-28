import copy from '@/copy/streak-map.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StreakMapPage } from '@/pages/streak-map-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Streak map',
    '/components/streak-map',
    copy.description,
  )
}

export default function StreakMapRoute() {
  return <StreakMapPage />
}
