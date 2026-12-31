// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/number-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { numberFieldPlayground } from '@/docs/playgrounds/fields/number-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NumberFieldExamples } from '@/examples/fields/number-field-examples'
import { NumberFieldShowcase } from '@/examples/fields/number-field-showcase'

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
