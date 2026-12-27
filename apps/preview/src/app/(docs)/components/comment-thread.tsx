import { writeControlMetadata } from '@/docs/page-metadata'
import { CommentThreadPage } from '@/pages/comment-thread-page'

export function generateMetadata() {
  return writeControlMetadata('Comment thread')
}

export default function CommentThreadRoute() {
  return <CommentThreadPage />
}
