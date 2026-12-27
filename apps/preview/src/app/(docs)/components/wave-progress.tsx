import { writeControlMetadata } from '@/docs/page-metadata'
import { WaveProgressPage } from '@/pages/wave-progress-page'

export function generateMetadata() {
  return writeControlMetadata('Wave progress')
}

export default function WaveProgressRoute() {
  return <WaveProgressPage />
}
