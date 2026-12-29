import copy from '@/copy/punch-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PunchCardPage } from '@/pages/punch-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Punch card',
    '/components/punch-card',
    copy.description,
  )
}

export default function PunchCardRoute() {
  return <PunchCardPage />
}
