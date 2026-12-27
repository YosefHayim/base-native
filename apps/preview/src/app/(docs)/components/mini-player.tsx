import { writeControlMetadata } from '@/docs/page-metadata'
import { MiniPlayerPage } from '@/pages/mini-player-page'

export function generateMetadata() {
  return writeControlMetadata('Mini player', '/components/mini-player')
}

export default function MiniPlayerRoute() {
  return <MiniPlayerPage />
}
