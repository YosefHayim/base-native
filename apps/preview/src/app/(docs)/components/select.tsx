// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { selectPlayground } from '@/docs/playgrounds/choices/select'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SelectExamples } from '@/examples/choices/select-examples'
import { SelectShowcase } from '@/examples/choices/select-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/select',
    copy.description,
  )
}

export default function SelectPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={selectPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SelectShowcase />}
      title={copy.title}
    >
      <SelectExamples />
    </ComponentPage>
  )
}
