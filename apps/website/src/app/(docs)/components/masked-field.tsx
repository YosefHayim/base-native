// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MaskedFieldExamples } from '@/components/fields/masked-field/examples'
import { maskedFieldPlayground } from '@/components/fields/masked-field/playground'
import { MaskedFieldShowcase } from '@/components/fields/masked-field/showcase'
import copy from '@/components/fields/masked-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
