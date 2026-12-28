import copy from '@/copy/video-feed.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { VideoFeedPage } from '@/pages/video-feed-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Video feed',
    '/components/video-feed',
    copy.description,
  )
}

export default function VideoFeedRoute() {
  return <VideoFeedPage />
}
