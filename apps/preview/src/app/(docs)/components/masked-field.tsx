import copy from '@/copy/masked-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { maskedFieldPlayground } from '@/docs/playgrounds/masked-field'
import { MaskedFieldExamples } from '@/pages/masked-field-examples'
import { MaskedFieldShowcase } from '@/pages/masked-field-showcase'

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
