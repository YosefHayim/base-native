import copy from '@/copy/mini-player.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MiniPlayerPage } from '@/pages/mini-player-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Mini player',
    '/components/mini-player',
    copy.description,
  )
}

export default function MiniPlayerRoute() {
  return <MiniPlayerPage />
}
