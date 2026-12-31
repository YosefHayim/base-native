// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { checkboxPlayground } from '@/docs/playgrounds/choices/checkbox'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CheckboxExamples } from '@/examples/choices/checkbox-examples'
import { CheckboxShowcase } from '@/examples/choices/checkbox-showcase'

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
