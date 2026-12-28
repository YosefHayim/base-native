import copy from '@/copy/comment-thread.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CommentThreadPage } from '@/pages/comment-thread-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Comment thread',
    '/components/comment-thread',
    copy.description,
  )
}

export default function CommentThreadRoute() {
  return <CommentThreadPage />
}
