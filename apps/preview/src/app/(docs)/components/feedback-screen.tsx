import { writeControlMetadata } from '@/docs/page-metadata'
import { FeedbackScreenPage } from '@/pages/feedback-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Feedback screen')
}

export default function FeedbackScreenRoute() {
  return <FeedbackScreenPage />
}
