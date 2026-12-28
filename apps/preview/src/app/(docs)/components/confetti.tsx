import copy from '@/copy/confetti.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfettiPage } from '@/pages/confetti-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Confetti',
    '/components/confetti',
    copy.description,
  )
}

export default function ConfettiRoute() {
  return <ConfettiPage />
}
