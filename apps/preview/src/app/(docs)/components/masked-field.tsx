// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/masked-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { maskedFieldPlayground } from '@/docs/playgrounds/fields/masked-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MaskedFieldExamples } from '@/examples/fields/masked-field-examples'
import { MaskedFieldShowcase } from '@/examples/fields/masked-field-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/masked-field',
    copy.description,
  )
}

export default function MaskedFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={maskedFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MaskedFieldShowcase />}
      title={copy.title}
    >
      <MaskedFieldExamples />
    </ComponentPage>
  )
}
