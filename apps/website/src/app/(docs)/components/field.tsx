// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FieldExamples } from '@/components/fields/field/examples'
import { fieldPlayground } from '@/components/fields/field/playground'
import { FieldShowcase } from '@/components/fields/field/showcase'
import copy from '@/components/fields/field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
