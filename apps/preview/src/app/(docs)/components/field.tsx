import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { fieldPlayground } from '@/docs/playgrounds/field'
import { FieldExamples } from '@/pages/field-examples'
import { FieldShowcase } from '@/pages/field-showcase'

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
