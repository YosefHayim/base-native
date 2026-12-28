import copy from '@/copy/grouped-bars.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GroupedBarsPage } from '@/pages/grouped-bars-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Grouped bars',
    '/components/grouped-bars',
    copy.description,
  )
}

export default function GroupedBarsRoute() {
  return <GroupedBarsPage />
}
