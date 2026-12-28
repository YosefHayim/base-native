import copy from '@/copy/progress-steps.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ProgressStepsPage } from '@/pages/progress-steps-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Progress steps',
    '/components/progress-steps',
    copy.description,
  )
}

export default function ProgressStepsRoute() {
  return <ProgressStepsPage />
}
