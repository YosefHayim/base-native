import { writeControlMetadata } from '@/docs/page-metadata'
import { ProgressPage } from '@/pages/progress-page'

export function generateMetadata() {
  return writeControlMetadata('Progress')
}

export default function ProgressRoute() {
  return <ProgressPage />
}
