import copy from '@/copy/run-splits.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RunSplitsPage } from '@/pages/run-splits-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Run splits',
    '/components/run-splits',
    copy.description,
  )
}

export default function RunSplitsRoute() {
  return <RunSplitsPage />
}
