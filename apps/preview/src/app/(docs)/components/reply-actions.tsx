import copy from '@/copy/reply-actions.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ReplyActionsPage } from '@/pages/reply-actions-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Reply actions',
    '/components/reply-actions',
    copy.description,
  )
}

export default function ReplyActionsRoute() {
  return <ReplyActionsPage />
}
