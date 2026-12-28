import { writeControlMetadata } from '@/docs/page-metadata'
import { SplitViewPage } from '@/pages/split-view-page'

export function generateMetadata() {
  return writeControlMetadata('Split view', '/components/split-view')
}

export default function SplitViewRoute() {
  return <SplitViewPage />
}
