import { writeControlMetadata } from '@/docs/page-metadata'
import { SwipeActionPage } from '@/pages/swipe-action-page'

export function generateMetadata() {
  return writeControlMetadata('Swipe actions', '/components/swipe-action')
}

export default function SwipeActionRoute() {
  return <SwipeActionPage />
}
