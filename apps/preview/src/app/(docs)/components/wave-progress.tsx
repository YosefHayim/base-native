import copy from '@/copy/wave-progress.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WaveProgressPage } from '@/pages/wave-progress-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Wave progress',
    '/components/wave-progress',
    copy.description,
  )
}

export default function WaveProgressRoute() {
  return <WaveProgressPage />
}
