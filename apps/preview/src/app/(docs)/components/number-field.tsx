import copy from '@/copy/number-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { numberFieldPlayground } from '@/docs/playgrounds/number-field'
import { NumberFieldExamples } from '@/pages/number-field-examples'
import { NumberFieldShowcase } from '@/pages/number-field-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/number-field',
    copy.description,
  )
}

export default function NumberFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={numberFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberFieldShowcase />}
      title={copy.title}
    >
      <NumberFieldExamples />
    </ComponentPage>
  )
}
