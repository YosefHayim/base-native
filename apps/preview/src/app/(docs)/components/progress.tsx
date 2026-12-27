import { writeControlMetadata } from '@/docs/page-metadata'
import { ProgressPage } from '@/pages/progress-page'

export function generateMetadata() {
  return writeControlMetadata('Progress', '/components/progress')
}

export default function ProgressRoute() {
  return <ProgressPage />
}
