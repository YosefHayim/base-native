import { writeControlMetadata } from '@/docs/page-metadata'
import { QuestionnairePage } from '@/pages/questionnaire-page'

export function generateMetadata() {
  return writeControlMetadata('Questionnaire')
}

export default function QuestionnaireRoute() {
  return <QuestionnairePage />
}
