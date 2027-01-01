// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CompareChangesExamples } from '@/components/words-and-labels/compare-changes/examples'
import { compareChangesPlayground } from '@/components/words-and-labels/compare-changes/playground'
import { CompareChangesShowcase } from '@/components/words-and-labels/compare-changes/showcase'
import copy from '@/components/words-and-labels/compare-changes/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/compare-changes',
    copy.description,
  )
}

export default function CompareChangesPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={compareChangesPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CompareChangesShowcase />}
      title={copy.title}
    >
      <CompareChangesExamples />
    </ComponentPage>
  )
}
