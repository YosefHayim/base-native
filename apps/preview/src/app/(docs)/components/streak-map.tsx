import { writeControlMetadata } from '@/docs/page-metadata'
import { StreakMapPage } from '@/pages/streak-map-page'

export function generateMetadata() {
  return writeControlMetadata('Streak map', '/components/streak-map')
}

export default function StreakMapRoute() {
  return <StreakMapPage />
}
