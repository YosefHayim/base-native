import copy from '@/copy/story-viewer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StoryViewerPage } from '@/pages/story-viewer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Story viewer',
    '/components/story-viewer',
    copy.description,
  )
}

export default function StoryViewerRoute() {
  return <StoryViewerPage />
}
