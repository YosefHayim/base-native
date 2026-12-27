import { writeControlMetadata } from '@/docs/page-metadata'
import { ExpandingCardPage } from '@/pages/expanding-card-page'

export function generateMetadata() {
  return writeControlMetadata('Expanding card', '/components/expanding-card')
}

export default function ExpandingCardRoute() {
  return <ExpandingCardPage />
}
