import copy from '@/copy/feedback-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FeedbackScreenPage } from '@/pages/feedback-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Feedback screen',
    '/components/feedback-screen',
    copy.description,
  )
}

export default function FeedbackScreenRoute() {
  return <FeedbackScreenPage />
}
