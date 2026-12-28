import copy from '@/copy/scroll-progress.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ScrollProgressPage } from '@/pages/scroll-progress-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Scroll progress',
    '/components/scroll-progress',
    copy.description,
  )
}

export default function ScrollProgressRoute() {
  return <ScrollProgressPage />
}
