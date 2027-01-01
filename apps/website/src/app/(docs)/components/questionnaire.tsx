// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { QuestionnaireExamples } from '@/components/choices/questionnaire/examples'
import { questionnairePlayground } from '@/components/choices/questionnaire/playground'
import { QuestionnaireShowcase } from '@/components/choices/questionnaire/showcase'
import copy from '@/components/choices/questionnaire/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
