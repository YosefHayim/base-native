import copy from '@/copy/breath-pacer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BreathPacerPage } from '@/pages/breath-pacer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Breath pacer',
    '/components/breath-pacer',
    copy.description,
  )
}

export default function BreathPacerRoute() {
  return <BreathPacerPage />
}
