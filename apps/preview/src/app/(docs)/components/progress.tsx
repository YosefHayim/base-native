import copy from '@/copy/progress.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ProgressPage } from '@/pages/progress-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Progress',
    '/components/progress',
    copy.description,
  )
}

export default function ProgressRoute() {
  return <ProgressPage />
}
