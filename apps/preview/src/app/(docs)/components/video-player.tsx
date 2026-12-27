import { writeControlMetadata } from '@/docs/page-metadata'
import { VideoPlayerPage } from '@/pages/video-player-page'

export function generateMetadata() {
  return writeControlMetadata('Video player', '/components/video-player')
}

export default function VideoPlayerRoute() {
  return <VideoPlayerPage />
}
