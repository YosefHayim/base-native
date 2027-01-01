// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CheckboxExamples } from '@/components/choices/checkbox/examples'
import { checkboxPlayground } from '@/components/choices/checkbox/playground'
import { CheckboxShowcase } from '@/components/choices/checkbox/showcase'
import copy from '@/components/choices/checkbox/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/checkbox',
    copy.description,
  )
}

export default function CheckboxPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={checkboxPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CheckboxShowcase />}
      title={copy.title}
    >
      <CheckboxExamples />
    </ComponentPage>
  )
}
