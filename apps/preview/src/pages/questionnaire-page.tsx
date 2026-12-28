import copy from '@/copy/questionnaire.json'
import { ComponentPage } from '@/docs/component-page'
import { questionnairePlayground } from '@/docs/playgrounds/questionnaire'
import { QuestionnairePreview } from '@/pages/questionnaire-preview'
import { QuestionnaireShowcase } from '@/pages/questionnaire-showcase'

export function QuestionnairePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={questionnairePlayground}
      previewPath="/preview/questionnaire"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<QuestionnaireShowcase />}
      title={copy.title}
    >
      <QuestionnairePreview />
    </ComponentPage>
  )
}
