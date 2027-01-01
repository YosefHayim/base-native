// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FormExamples } from '@/components/fields/form/examples'
import { formPlayground } from '@/components/fields/form/playground'
import { FormShowcase } from '@/components/fields/form/showcase'
import copy from '@/components/fields/form/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/form', copy.description)
}

export default function FormPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={formPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FormShowcase />}
      title={copy.title}
    >
      <FormExamples />
    </ComponentPage>
  )
}
