import copy from '@/copy/questions-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { QuestionsScreenPage } from '@/pages/questions-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Questions screen',
    '/components/questions-screen',
    copy.description,
  )
}

export default function QuestionsScreenRoute() {
  return <QuestionsScreenPage />
}
