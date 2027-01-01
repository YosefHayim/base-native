// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SelectExamples } from '@/components/choices/select/examples'
import { selectPlayground } from '@/components/choices/select/playground'
import { SelectShowcase } from '@/components/choices/select/showcase'
import copy from '@/components/choices/select/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
