import { writeControlMetadata } from '@/docs/page-metadata'
import { GroupedBarsPage } from '@/pages/grouped-bars-page'

export function generateMetadata() {
  return writeControlMetadata('Grouped bars')
}

export default function GroupedBarsRoute() {
  return <GroupedBarsPage />
}
