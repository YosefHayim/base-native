import copy from '@/copy/video-trimmer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { VideoTrimmerPage } from '@/pages/video-trimmer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Video trimmer',
    '/components/video-trimmer',
    copy.description,
  )
}

export default function VideoTrimmerRoute() {
  return <VideoTrimmerPage />
}
