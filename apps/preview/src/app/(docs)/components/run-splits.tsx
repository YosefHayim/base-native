// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/run-splits.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { runSplitsPlayground } from '@/docs/playgrounds/maps-and-places/run-splits'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RunSplitsExamples } from '@/examples/maps-and-places/run-splits-examples'
import { RunSplitsShowcase } from '@/examples/maps-and-places/run-splits-showcase'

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
