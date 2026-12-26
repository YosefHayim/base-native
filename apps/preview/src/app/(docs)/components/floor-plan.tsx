import { writeControlMetadata } from '@/docs/page-metadata'
import { FloorPlanPage } from '@/pages/floor-plan-page'

export function generateMetadata() {
  return writeControlMetadata('Floor plan')
}

export default function FloorPlanRoute() {
  return <FloorPlanPage />
}
