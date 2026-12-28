import copy from '@/copy/scratch-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ScratchCardPage } from '@/pages/scratch-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Scratch card',
    '/components/scratch-card',
    copy.description,
  )
}

export default function ScratchCardRoute() {
  return <ScratchCardPage />
}
