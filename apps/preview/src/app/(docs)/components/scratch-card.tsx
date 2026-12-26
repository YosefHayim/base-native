import { writeControlMetadata } from '@/docs/page-metadata'
import { ScratchCardPage } from '@/pages/scratch-card-page'

export function generateMetadata() {
  return writeControlMetadata('Scratch card')
}

export default function ScratchCardRoute() {
  return <ScratchCardPage />
}
