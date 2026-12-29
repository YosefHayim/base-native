import copy from '@/copy/questionnaire.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { questionnairePlayground } from '@/docs/playgrounds/questionnaire'
import { QuestionnaireExamples } from '@/pages/questionnaire-examples'
import { QuestionnaireShowcase } from '@/pages/questionnaire-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/questionnaire',
    copy.description,
  )
}

export default function QuestionnairePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={questionnairePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<QuestionnaireShowcase />}
      title={copy.title}
    >
      <QuestionnaireExamples />
    </ComponentPage>
  )
}
