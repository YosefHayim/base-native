// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/questionnaire.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { questionnairePlayground } from '@/docs/playgrounds/choices/questionnaire'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { QuestionnaireExamples } from '@/examples/choices/questionnaire-examples'
import { QuestionnaireShowcase } from '@/examples/choices/questionnaire-showcase'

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
