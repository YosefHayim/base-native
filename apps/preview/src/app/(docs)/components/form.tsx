import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { formPlayground } from '@/docs/playgrounds/form'
import { FormExamples } from '@/pages/form-examples'
import { FormShowcase } from '@/pages/form-showcase'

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
