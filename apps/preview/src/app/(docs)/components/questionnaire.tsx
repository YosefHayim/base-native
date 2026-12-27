import { writeControlMetadata } from '@/docs/page-metadata'
import { QuestionnairePage } from '@/pages/questionnaire-page'

export function generateMetadata() {
  return writeControlMetadata('Questionnaire', '/components/questionnaire')
}

export default function QuestionnaireRoute() {
  return <QuestionnairePage />
}
