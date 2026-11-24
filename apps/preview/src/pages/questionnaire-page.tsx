import copy from '@/copy/questionnaire.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { QuestionnairePreview } from '@/pages/questionnaire-preview'

export function QuestionnairePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/questionnaire"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <QuestionnairePreview />
    </ComponentPage>
  )
}
