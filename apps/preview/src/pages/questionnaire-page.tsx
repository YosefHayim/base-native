import { ComponentPage } from '@/docs/component-page'
import { QuestionnairePreview } from '@/pages/questionnaire-preview'

import copy from '@/copy/questionnaire.json'

export function QuestionnairePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/questionnaire"
      title={copy.title}
    >
      <QuestionnairePreview />
    </ComponentPage>
  )
}
