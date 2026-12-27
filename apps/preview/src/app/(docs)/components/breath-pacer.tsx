import { writeControlMetadata } from '@/docs/page-metadata'
import { BreathPacerPage } from '@/pages/breath-pacer-page'

export function generateMetadata() {
  return writeControlMetadata('Breath pacer', '/components/breath-pacer')
}

export default function BreathPacerRoute() {
  return <BreathPacerPage />
}
