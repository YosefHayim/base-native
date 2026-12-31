// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/input-group.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { inputGroupPlayground } from '@/docs/playgrounds/fields/input-group'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { InputGroupExamples } from '@/examples/fields/input-group-examples'
import { InputGroupShowcase } from '@/examples/fields/input-group-showcase'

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
