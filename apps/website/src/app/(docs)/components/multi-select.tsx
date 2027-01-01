// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MultiSelectExamples } from '@/components/choices/multi-select/examples'
import { multiSelectPlayground } from '@/components/choices/multi-select/playground'
import { MultiSelectShowcase } from '@/components/choices/multi-select/showcase'
import copy from '@/components/choices/multi-select/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/multi-select',
    copy.description,
  )
}

export default function MultiSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={multiSelectPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MultiSelectShowcase />}
      title={copy.title}
    >
      <MultiSelectExamples />
    </ComponentPage>
  )
}
