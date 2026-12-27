import { writeControlMetadata } from '@/docs/page-metadata'
import { ProgressStepsPage } from '@/pages/progress-steps-page'

export function generateMetadata() {
  return writeControlMetadata('Progress steps', '/components/progress-steps')
}

export default function ProgressStepsRoute() {
  return <ProgressStepsPage />
}
