import { writeControlMetadata } from '@/docs/page-metadata'
import { VideoTrimmerPage } from '@/pages/video-trimmer-page'

export function generateMetadata() {
  return writeControlMetadata('Video trimmer', '/components/video-trimmer')
}

export default function VideoTrimmerRoute() {
  return <VideoTrimmerPage />
}
