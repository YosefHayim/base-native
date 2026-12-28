import copy from '@/copy/swipe-action.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SwipeActionPage } from '@/pages/swipe-action-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Swipe actions',
    '/components/swipe-action',
    copy.description,
  )
}

export default function SwipeActionRoute() {
  return <SwipeActionPage />
}
