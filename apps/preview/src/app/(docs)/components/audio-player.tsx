import copy from '@/copy/audio-player.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AudioPlayerPage } from '@/pages/audio-player-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Audio player',
    '/components/audio-player',
    copy.description,
  )
}

export default function AudioPlayerRoute() {
  return <AudioPlayerPage />
}
