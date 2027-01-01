// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RunSplitsExamples } from '@/components/maps-and-places/run-splits/examples'
import { runSplitsPlayground } from '@/components/maps-and-places/run-splits/playground'
import { RunSplitsShowcase } from '@/components/maps-and-places/run-splits/showcase'
import copy from '@/components/maps-and-places/run-splits/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/run-splits',
    copy.description,
  )
}

export default function RunSplitsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={runSplitsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RunSplitsShowcase />}
      title={copy.title}
    >
      <RunSplitsExamples />
    </ComponentPage>
  )
}
