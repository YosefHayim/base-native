import { writeControlMetadata } from '@/docs/page-metadata'
import { AudioPlayerPage } from '@/pages/audio-player-page'

export function generateMetadata() {
  return writeControlMetadata('Audio player')
}

export default function AudioPlayerRoute() {
  return <AudioPlayerPage />
}
