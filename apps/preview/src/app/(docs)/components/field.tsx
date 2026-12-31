// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { fieldPlayground } from '@/docs/playgrounds/fields/field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FieldExamples } from '@/examples/fields/field-examples'
import { FieldShowcase } from '@/examples/fields/field-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/field', copy.description)
}

export default function FieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FieldShowcase />}
      title={copy.title}
    >
      <FieldExamples />
    </ComponentPage>
  )
}
