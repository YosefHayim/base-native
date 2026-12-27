import { writeControlMetadata } from '@/docs/page-metadata'
import { DictationButtonPage } from '@/pages/dictation-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Dictation button',
    '/components/dictation-button',
  )
}

export default function DictationButtonRoute() {
  return <DictationButtonPage />
}
