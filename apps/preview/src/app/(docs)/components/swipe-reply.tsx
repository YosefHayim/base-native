import copy from '@/copy/swipe-reply.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SwipeReplyPage } from '@/pages/swipe-reply-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Swipe reply',
    '/components/swipe-reply',
    copy.description,
  )
}

export default function SwipeReplyRoute() {
  return <SwipeReplyPage />
}
