import { writeControlMetadata } from '@/docs/page-metadata'
import { PillPackPage } from '@/pages/pill-pack-page'

export function generateMetadata() {
  return writeControlMetadata('Pill pack', '/components/pill-pack')
}

export default function PillPackRoute() {
  return <PillPackPage />
}
