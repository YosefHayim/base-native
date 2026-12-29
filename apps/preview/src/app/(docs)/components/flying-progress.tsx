import copy from '@/copy/flying-progress.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FlyingProgressPage } from '@/pages/flying-progress-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Flying progress',
    '/components/flying-progress',
    copy.description,
  )
}

export default function FlyingProgressRoute() {
  return <FlyingProgressPage />
}
