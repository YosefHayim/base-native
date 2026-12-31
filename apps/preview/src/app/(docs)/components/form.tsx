// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { formPlayground } from '@/docs/playgrounds/fields/form'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FormExamples } from '@/examples/fields/form-examples'
import { FormShowcase } from '@/examples/fields/form-showcase'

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
