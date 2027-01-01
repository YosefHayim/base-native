// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { InputGroupExamples } from '@/components/fields/input-group/examples'
import { inputGroupPlayground } from '@/components/fields/input-group/playground'
import { InputGroupShowcase } from '@/components/fields/input-group/showcase'
import copy from '@/components/fields/input-group/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/input-group',
    copy.description,
  )
}

export default function InputGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inputGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InputGroupShowcase />}
      title={copy.title}
    >
      <InputGroupExamples />
    </ComponentPage>
  )
}
