import copy from '@/copy/questionnaire.json'
import { ComponentPage } from '@/docs/component-page'
import { QuestionnairePreview } from '@/pages/questionnaire-preview'

export function QuestionnairePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/questionnaire"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <QuestionnairePreview />
    </ComponentPage>
  )
}
