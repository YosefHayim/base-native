import { writeControlMetadata } from '@/docs/page-metadata'
import { ReplyActionsPage } from '@/pages/reply-actions-page'

export function generateMetadata() {
  return writeControlMetadata('Reply actions')
}

export default function ReplyActionsRoute() {
  return <ReplyActionsPage />
}
