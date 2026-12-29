import copy from '@/copy/flying-comments.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FlyingCommentsPage } from '@/pages/flying-comments-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Flying comments',
    '/components/flying-comments',
    copy.description,
  )
}

export default function FlyingCommentsRoute() {
  return <FlyingCommentsPage />
}
