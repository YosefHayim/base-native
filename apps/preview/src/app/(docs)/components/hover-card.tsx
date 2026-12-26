import { writeControlMetadata } from '@/docs/page-metadata'
import { HoverCardPage } from '@/pages/hover-card-page'

export function generateMetadata() {
  return writeControlMetadata('Hover card')
}

export default function HoverCardRoute() {
  return <HoverCardPage />
}
