// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NumberFieldExamples } from '@/components/fields/number-field/examples'
import { numberFieldPlayground } from '@/components/fields/number-field/playground'
import { NumberFieldShowcase } from '@/components/fields/number-field/showcase'
import copy from '@/components/fields/number-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
