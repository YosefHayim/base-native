import copy from '@/copy/hover-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HoverCardPage } from '@/pages/hover-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Hover card',
    '/components/hover-card',
    copy.description,
  )
}

export default function HoverCardRoute() {
  return <HoverCardPage />
}
