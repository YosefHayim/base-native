import { writeControlMetadata } from '@/docs/page-metadata'
import { RunSplitsPage } from '@/pages/run-splits-page'

export function generateMetadata() {
  return writeControlMetadata('Run splits', '/components/run-splits')
}

export default function RunSplitsRoute() {
  return <RunSplitsPage />
}
