import copy from '@/copy/step-tray.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StepTrayPage } from '@/pages/step-tray-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Step tray',
    '/components/step-tray',
    copy.description,
  )
}

export default function StepTrayRoute() {
  return <StepTrayPage />
}
