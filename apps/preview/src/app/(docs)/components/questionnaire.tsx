import copy from '@/copy/questionnaire.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { QuestionnairePage } from '@/pages/questionnaire-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Questionnaire',
    '/components/questionnaire',
    copy.description,
  )
}

export default function QuestionnaireRoute() {
  return <QuestionnairePage />
}
