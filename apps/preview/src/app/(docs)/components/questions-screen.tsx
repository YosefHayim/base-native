import { writeControlMetadata } from '@/docs/page-metadata'
import { QuestionsScreenPage } from '@/pages/questions-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Questions screen',
    '/components/questions-screen',
  )
}

export default function QuestionsScreenRoute() {
  return <QuestionsScreenPage />
}
